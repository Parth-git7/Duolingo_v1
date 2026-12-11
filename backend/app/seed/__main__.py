"""CLI: python -m app.seed [--reset]"""
import argparse

from app.db.base import SessionLocal
from app.seed import reset_all, seed_all

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--reset", action="store_true", help="wipe all rows first")
    args = ap.parse_args()
    with SessionLocal() as db:
        if args.reset:
            reset_all(db)
        seed_all(db)
    print("Seed complete.")
