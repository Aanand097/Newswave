from fastapi import FastAPI

app = FastAPI(title="NewsWave AI/OCR service")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}