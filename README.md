# BriefReady

BriefReady turns a pasted client request into an editable, source-linked project brief. The browser identifies requirement fields, labels gaps, and offers client questions and exports.

## Run the app

```bash
npm ci
npm run dev
```

Open http://localhost:3000. Paste a request and choose **Review request**. The default review and LaTeX export run locally.

## Optional LLM service

Run `npm start` from `LLM server` after configuring its provider, model and credentials in the server environment. In the UI, enter the service's `/health`, `/v1/questions` and `/v1/latex` URLs. See the [endpoint guide](public/LLM_ENDPOINT_SERVER.md).

## Verification and evidence

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

The [evaluation folder](evaluation/README.md) contains synthetic fixtures, a smoke runner and recorded reports. Start the app before running `python evaluation/scripts/run_smoke_eval.py`. The [benchmark summary](evaluation/reports/benchmark-summary.md) explains the measurements and limitations. The synthetic results are not a real-world accuracy benchmark.

See [architecture](docs/ARCHITECTURE.md), [testing report](docs/TESTING_REPORT.md), [known limitations](docs/KNOWN_LIMITATIONS.md), and [improvement status](docs/IMPROVEMENT_STATUS.md) for implementation context.
