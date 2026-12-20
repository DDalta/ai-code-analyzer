# AI Code Analyzer Project

A real-time code analyzer application that lets users upload code files and receive a comprehensive analysis of code structure and implementation, revealing any potential issues. The AI will score each finding by severity (high, medium, or low) and provide a 2-sentence description of the problem and a potential fix. 

This was a personal project to teach me frontend and backend development, as well as LLM integration. The backend uses a RESTful design, HTTP streaming with SSE, splits large inputs, combines results (chunking), and includes unit tests to ensure predictable functionality. The frontend uses a reducer pattern in a custom hook to parse streamed data and inform the user of the application’s state.

## Pipeline
When a user uploads a code file to the backend, a new job is started, and a unique identifier is sent back to the client.

Everything that occurs in a job is recorded as events. The job starts by verifying the uploaded file to ensure its type and size are supported. Once verified, the file’s contents are extracted and split into chunks to decrease token cost and avoid overwhelming the LLM’s context window. Each chunk is sent to an LLM with a prompt to analyze it. As tokens arrive from the LLM, they are accumulated and flushed into a dedicated event every 50ms. 

On the client side, a request to receive streamed events via SSE is sent to the backend along with the job ID. The backend subscribes the client to the associated job and begins streaming all job events until all have been sent. Once all events are sent, the backend waits for more incoming events or a signal that the job has finished.

When the client receives streamed data, it uses a reducer pattern to track and inform the user of the job’s state. Incoming tokens from the LLM accumulate into an analysis summary and are displayed to the user. If the client disconnects, the browser saves the ID of the last event it received, which it uses on reconnect to resume streaming starting from that last event. 

At any point during the job, the user can cancel and start a new analysis. After the LLM sends the last token, the backend publishes a completion event, signaling the job's completion and closing the SSE source on the client side. 

The analysis result can then be downloaded to the user’s system. 

The app currently only supports API requests to Google's Gemini and Anthropic's Claude.

Supported code files: .py, .rs, .c, .cpp, .cs, .h, .js, .jsx, .ts, .tsx, .java, .go, .rb, .php, .sh, .sql, .html, .css, .json, .yaml, .yml, .md

## Running the Application
Starting front end:
```npm start dev```

Starting back end:
```uv run uvicorn app.main:app --port 3000```

## Potential TODO
Stuff I would want to add/change if I ever returned to this project.
- Containerize the frontend and backend with Docker and add CI that runs the test suites on every push.
- Store results in a database to allow users to return and view their analysis.
- Add support for latex rendering.
- Add a retry feature for when the backend fails to connect to the LLM.
- More tests for the API.
- Maybe add support for a local model?
