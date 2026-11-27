from contextlib import asynccontextmanager

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from application.client.api_raida_client import TaskClient
from application.routes import router
from application.settings import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.task_client = TaskClient()
    yield
    await app.state.task_client.close()


app = FastAPI(title="Focus", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(router, prefix=settings.api.prefix)

if __name__ == "__main__":
    uvicorn.run("main:app",
                port=settings.run.port,
                host=settings.run.host,
                )
