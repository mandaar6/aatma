# AATMA - AI-Assisted Threat Modeling Agent

AATMA is a Docker-based workspace for reviewing the security of a software design. Describe a system and optionally attach an architecture diagram. Google Gemini generates a data-flow diagram showing trust boundaries and a report covering risks, proposed mitigations, and validation steps.

The interface offers STRIDE, STRIDE-LM, PASTA, LINDDUN, DREAD, CVSS, and MASTERO. Review the generated findings against your design before acting on them.

## Run locally with Docker

1. Install Docker with Compose and obtain a Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Copy `.env.example` to `.env` and set `GEMINI_API_KEY`. Git ignores `.env`.
3. From the project directory, run:

   ```sh
   docker compose up --build
   ```

4. Open [AATMA on localhost](http://127.0.0.1:3000). Stop the app with Ctrl+C or run `docker compose down` in another terminal.

## Data sent to external services

The web app runs on localhost. Google Gemini receives the system description and any uploaded architecture image when you submit an analysis. If you download a PNG, the browser sends the generated Mermaid diagram source to mermaid.ink. The interface also requests its fonts from Google Fonts.

## Project credit

AATMA builds on a jointly developed project originally published as [Threaten](https://github.com/pruthuraut/threaten). The upstream README describes the project as MIT-licensed, and the upstream repository currently has no standalone license file.
