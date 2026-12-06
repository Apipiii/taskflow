import csv
import sys
from collections import Counter

def analyze(filename):
    try:
        with open(filename, encoding="utf-8-sig") as file:
            tasks = list(csv.DictReader(file))

        if not tasks:
            print("Data tugas masih kosong.")
            return

        status = Counter(task["status"] for task in tasks)
        total = len(tasks)
        selesai = status.get("Selesai", 0)

        print("\n===== TASKFLOW ANALYSIS =====")
        print("Total tugas :", total)
        print("Selesai     :", selesai)
        print("Proses      :", status.get("Proses", 0))
        print("Belum       :", status.get("Belum Dikerjakan", 0))

        persentase = selesai / total * 100
        print("Penyelesaian:", round(persentase, 2), "%")
        print("============================")

    except FileNotFoundError:
        print("File CSV tidak ditemukan.")

if __name__ == "__main__":
    if len(sys.argv) > 1:
        analyze(sys.argv[1])
    else:
        print("Gunakan: python analyze.py tasks.csv")
