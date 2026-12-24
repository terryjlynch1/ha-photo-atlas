import hashlib
import json
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor, TimeoutError
from pathlib import Path

from PIL import Image

from custom_components.photo_atlas import catalogue
from custom_components.photo_atlas.media import resolve_sources


class CatalogueTests(unittest.TestCase):
    def sources(self, extra=""):
        return resolve_sources(
            {"local": self.base},
            {
                "frame_folder": "local/photos",
                "library_folders": "local/" + extra if extra else "",
            },
        )

    def test_hearts_survive_rescans_and_concurrent_frame_and_library_taps(self):
        extra = self.base / "extra"
        extra.mkdir()
        self.photo("a b.jpg").replace(extra / "a b.jpg")
        self.photo("a b.jpg")
        store = catalogue.Catalogue(self.sources("extra"), self.base / "cache")
        store.scan()
        media, second = [
            p["id"] for p in sorted(store.page()["items"], key=lambda p: not p["frame"])
        ]
        self.assertEqual(store.photo_hearts(media), 0)
        with ThreadPoolExecutor(4) as pool:
            counts = pool.map(lambda key: store.photo_hearts(key, True), [media] * 10)
            self.assertEqual(sorted(counts), list(range(1, 11)))
        self.assertEqual(store.photo_hearts(second), 0)
        with self.assertRaises(ValueError):
            store.photo_hearts(media + ".missing", True)
        self.photo("a b.jpg", "New caption")
        self.store.scan()
        self.assertEqual(self.store.photo_hearts(media), 10)

    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory(prefix="ha-photo-catalogue-")
        self.addCleanup(self.temporary.cleanup)
        self.base = Path(self.temporary.name)
        self.photos = self.base / "photos"
        self.photos.mkdir()
        self.store = catalogue.Catalogue(self.sources(), self.base / "cache")

    def photo(
        self, name="photo.jpg", description="Sunset at the beach", taken="2023:04:05 18:30:00"
    ):
        path = self.photos / name
        path.parent.mkdir(parents=True, exist_ok=True)
        exif = Image.Exif()
        exif[270] = description
        if taken is not None:
            exif[34665] = {36867: taken}
        Image.new("RGB", (800, 600), "coral").save(path, exif=exif)
        return path

    def test_replacement_with_preserved_modification_time_is_not_selected(self):
        import os

        path = self.photo()
        info = path.stat()
        self.store.scan()
        original = self.store.page()["items"][0]
        replacement = path.with_suffix(".tmp")
        replacement.write_bytes(path.read_bytes())
        os.utime(replacement, ns=(info.st_atime_ns, info.st_mtime_ns))
        replacement.replace(path)
        with self.assertRaises(FileNotFoundError):
            self.store.original(original["id"], original["version"])
        self.store.scan()
        self.assertNotEqual(original["version"], self.store.page()["items"][0]["version"])

    def test_metadata_thumbnail_and_original_preserved(self):
        path = self.photo()
        original = hashlib.sha256(path.read_bytes()).hexdigest()
        result = self.store.scan()
        item = self.store.page()["items"][0]
        self.assertEqual((result["total"], result["changed"]), (1, 1))
        self.assertEqual(item["description"], "Sunset at the beach")
        self.assertEqual(item["taken"], "2023-04-05T18:30:00")
        self.assertIsNone(item["latitude"])
        self.assertIsNone(item["longitude"])
        self.assertTrue(item["frame"])
        self.assertEqual(self.store.original(item["id"], item["version"]), path.resolve())
        with Image.open(self.store.thumbnail(item["id"], item["version"])) as thumbnail:
            self.assertEqual(thumbnail.size, (480, 360))
            self.assertFalse(thumbnail.getexif())
        self.assertEqual(hashlib.sha256(path.read_bytes()).hexdigest(), original)
        self.assertEqual(self.store.scan()["changed"], 0)
        self.assertEqual(self.store.page()["revision"], result["revision"])

    def test_utf8_exif_and_cached_captions_preserve_original_photos(self):
        expected = "H\u00e0 N\u1ed9i, Vietnam"
        path = self.photo(description=expected.encode("utf-8"))
        original = hashlib.sha256(path.read_bytes()).hexdigest()
        with Image.open(path) as image:
            self.assertEqual(image.getexif()[270], expected.encode("utf-8").decode("latin-1"))
        self.store.scan()
        before = self.store.page()
        self.assertEqual(before["items"][0]["description"], expected)
        cached = dict(before["items"][0], description=expected.encode("utf-8").decode("latin-1"))
        with self.store.connect() as database:
            database.execute(
                "UPDATE photos SET record=? WHERE id=?", (json.dumps(cached), cached["id"])
            )
        self.assertEqual(self.store.page(), before)
        self.assertEqual(self.store.scan()["changed"], 0)
        self.assertEqual(self.store.page(), before)
        self.assertEqual(hashlib.sha256(path.read_bytes()).hexdigest(), original)

    def test_caption_decoder_preserves_valid_unicode_and_latin1(self):
        for value in [
            "H\u00e0 N\u1ed9i, Vietnam",
            "Malm\u00f6, Sweden",
            "\u6771\u4eac, Japan",
            "Caf\u00e9",
            "\u00a9 2026",
            "Paris",
        ]:
            with self.subTest(value=value):
                self.assertEqual(catalogue.description_text(value), value)
                self.assertEqual(catalogue.description_text(value.encode("utf-8")), value)
        self.assertEqual(catalogue.description_text(b"Malm\xf6, Sweden"), "Malm\u00f6, Sweden")
        self.assertEqual(catalogue.description_text(None), "")

    def test_changed_and_deleted_files_refresh_index(self):
        path = self.photo()
        self.store.scan()
        before = self.store.page()["items"][0]
        self.photo(description="A different description")
        self.store.scan()
        after = self.store.page()["items"][0]
        self.assertEqual(before["id"], after["id"])
        self.assertNotEqual(before["version"], after["version"])
        self.assertEqual(after["description"], "A different description")
        with self.assertRaises(ValueError):
            self.store.page(revision=0)
        path.unlink()
        self.assertEqual(self.store.scan()["total"], 0)

    def test_additional_folder_preserves_existing_ids_and_originals(self):
        primary = self.photo()
        self.store.scan()
        before = self.store.page()["items"][0]
        additional = self.base / "albums"
        additional.mkdir()
        portrait = additional / "photo.jpg"
        Image.new("RGB", (600, 900), "navy").save(portrait)
        originals = {
            path: hashlib.sha256(path.read_bytes()).hexdigest() for path in [primary, portrait]
        }
        store = catalogue.Catalogue(self.sources("albums"), self.base / "cache")
        result = store.scan()
        self.assertEqual((result["total"], result["changed"]), (2, 2))
        items = store.page()["items"]
        self.assertIn(before, items)
        extra = next(item for item in items if item["id"] != before["id"])
        self.assertFalse(extra["frame"])
        with Image.open(store.thumbnail(extra["id"], extra["version"])) as thumbnail:
            self.assertEqual(thumbnail.size, (320, 480))
        self.assertEqual(store.scan()["changed"], 0)
        for path, digest in originals.items():
            self.assertEqual(hashlib.sha256(path.read_bytes()).hexdigest(), digest)
        with self.assertRaises(ValueError):
            store.safe_source(".albums/../photos/photo.jpg")

    def test_unavailable_additional_folder_keeps_complete_catalogue(self):
        self.photo()
        additional = self.base / "albums"
        additional.mkdir()
        Image.new("RGB", (100, 200)).save(additional / "portrait.jpg")
        store = catalogue.Catalogue(self.sources("albums"), self.base / "cache")
        store.scan()
        before = store.page()
        additional.rename(self.base / "offline-additional")
        with self.assertRaises(FileNotFoundError):
            store.scan()
        self.assertEqual(store.page(), before)

    def test_additional_folder_boundaries_and_hidden_files(self):
        additional = self.base / "albums"
        additional.mkdir()
        Image.new("RGB", (100, 200)).save(additional / ".hidden.jpg")
        (additional / "trip").mkdir()
        Image.new("RGB", (100, 200)).save(additional / "trip" / "portrait.jpg")
        with self.assertRaises(ValueError):
            catalogue.Catalogue(self.sources("albums"), additional / "cache")
        with self.assertRaises(ValueError):
            self.sources("photos")
        store = catalogue.Catalogue(self.sources("albums"), self.base / "cache")
        self.assertEqual(store.scan()["total"], 1)
        item = store.page()["items"][0]
        self.assertFalse(item["frame"])
        self.assertTrue(store.thumbnail(item["id"], item["version"]).is_file())
        (additional / "trip" / "portrait.jpg").unlink()
        self.assertEqual(store.scan()["total"], 0)

    def test_supported_photo_types_and_thumbnail_dimensions(self):
        for name in ("image.JPEG", "photo.png", "web.webp", "excluded.bmp"):
            Image.new("RGB", (1440, 720), "blue").save(self.photos / name)
        self.assertEqual(self.store.scan()["total"], 3)
        for record in self.store.page()["items"]:
            with Image.open(self.store.thumbnail(record["id"], record["version"])) as thumb:
                self.assertEqual(thumb.size, (480, 240))

    def test_missing_invalid_and_corrupt_metadata(self):
        self.photo(taken=None, description="")
        self.photo("invalid.jpg", taken="0000:00:00 00:00:00")
        (self.photos / "broken.jpg").write_bytes(b"not an image")
        result = self.store.scan()
        self.assertEqual((result["total"], result["skipped"]), (2, 1))
        self.assertTrue(all(item["taken"] is None for item in self.store.page()["items"]))

    def test_coordinates_preserve_zero_and_reject_invalid_values(self):
        self.assertEqual(catalogue.coordinate([0, 0, 0], "N", 90), 0)
        self.assertAlmostEqual(catalogue.coordinate([51, 30, 30], "S", 90), -51.508333333)
        for values, reference in [
            ([91, 0, 0], "N"),
            ([0, 60, 0], "N"),
            ([0, 0, float("nan")], "N"),
            ([0, 0, 0], "E"),
            (None, "N"),
        ]:
            self.assertIsNone(catalogue.coordinate(values, reference, 90))

    def test_root_and_traversal_protection(self):
        with self.assertRaises(ValueError):
            catalogue.Catalogue(self.sources(), self.photos / "cache")
        outside = self.base / "outside.jpg"
        Image.new("RGB", (10, 10)).save(outside)
        with self.assertRaises(ValueError):
            self.store.safe_source("../outside.jpg")
        with self.assertRaises(FileNotFoundError):
            self.store.thumbnail("../outside", "unknown")

    def test_unavailable_folder_keeps_previous_catalogue(self):
        self.photo()
        self.store.scan()
        before = self.store.page()
        self.photos.rename(self.base / "offline")
        with self.assertRaises(FileNotFoundError):
            self.store.scan()
        self.assertEqual(self.store.page(), before)

    def test_nested_and_hidden_files(self):
        self.photo("trip/photo.jpg")
        self.photo(".private/hidden.jpg")
        self.photo(".hidden.jpg")
        self.assertEqual(self.store.scan()["total"], 1)
        self.assertEqual(self.store.page()["items"][0]["filename"], "photo.jpg")

    def test_reconfiguration_does_not_expose_old_photos(self):
        (self.base / "albums").mkdir()
        self.photo()
        self.store.scan()
        changed = catalogue.Catalogue(self.sources("albums"), self.base / "cache")
        self.assertEqual(changed.page()["total"], 0)
        changed.scan()
        self.assertEqual(changed.page()["items"], self.store.page()["items"])
        with self.assertRaises(ValueError):
            changed.page(revision=self.store.page()["revision"])

    def test_untrusted_roots_and_replaced_file(self):
        self.photo()
        (self.base / "linked").symlink_to(self.photos, target_is_directory=True)
        for name in ["linked", "photos", "../photos", ".cache", "photos/..", "/photos"]:
            with self.subTest(name=name), self.assertRaises(ValueError):
                self.sources(name)
        self.store.scan()
        record = self.store.page()["items"][0]
        self.photo(description="changed contents")
        with self.assertRaises(FileNotFoundError):
            self.store.original(record["id"], record["version"])
        (self.photos / "photo.jpg").unlink()
        (self.photos / "photo.jpg").symlink_to(self.base / "elsewhere")
        self.assertEqual(self.store.scan()["total"], 0)

    def test_shutdown_keeps_previous_revision(self):
        self.photo()
        self.store.scan()
        before = self.store.page()
        self.photo("new.jpg")
        self.store.stopped.set()
        with self.assertRaises(InterruptedError):
            self.store.scan()
        self.assertEqual(self.store.page(), before)

    def test_readers_remain_available_during_large_index_transaction(self):
        self.photo()
        self.store.scan()
        with ThreadPoolExecutor(max_workers=1) as executor:
            with self.store.connect() as writer:
                writer.execute("PRAGMA cache_size=10")
                for index in range(50):
                    writer.execute(
                        "INSERT INTO photos VALUES (?,?,?,?)",
                        (str(index), str(index), "version", "x" * 10000),
                    )
                pending = executor.submit(self.store.page, 0, 0)
                try:
                    result = pending.result(timeout=2)
                except TimeoutError:
                    writer.rollback()
                    self.fail("Catalogue reader blocked behind the index transaction")
                self.assertEqual(result["total"], 1)
                writer.rollback()

    def test_offline_share_does_not_block_local_scan(self):
        self.photo()
        sources = resolve_sources(
            {"local": self.base}, {"folders": ["local/photos", "local/Albums"]}, allow_offline=True
        )
        store = catalogue.Catalogue(sources, self.base / "cache")
        self.assertEqual(store.scan(True)["offline"], 1)
        self.assertEqual(store.page()["total"], 1)
        extra = self.base / "Albums"
        extra.mkdir()
        Image.new("RGB", (50, 40)).save(extra / "extra.jpg")
        self.assertEqual(store.scan(True)["offline"], 0)
        self.assertEqual(store.page()["total"], 2)
        extra.rename(self.base / "offline")
        self.assertEqual(store.scan(True)["offline"], 1)
        self.assertEqual(store.page()["total"], 1)


if __name__ == "__main__":
    unittest.main()
