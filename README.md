# Literature Database

A lightweight, portable, and browser-based tool for tracking and organizing your academic literature, papers, and reading pipeline.

## Features
- **Organized Tracking:** Categorize papers across Bibliographic, Reading Pipeline, Content, and Critical synthesis views.
- **Easy Filtering & Search:** Search across all fields and filter by reading status, priority, or relevance.
- **CSV Export:** Easily export your database into a `.csv` format to load into Excel, Sheets, or other tools.
- **Portable & Local:** All data is saved to a local `data.json` file on your machine, ensuring complete privacy.
- **No Dependencies:** Clean HTML/CSS/JS frontend without the need for large build steps or modern frontend frameworks.

## Running the Application

Because modern browsers restrict web pages from directly overwriting local files behind the scenes, this tool uses a tiny local server to handle saving your edits into the `data.json` file. 

### Start the Server

Open a terminal in this repository's folder and run **one** of the following server scripts based on what you have installed:

**Using Python:**
```bash
python server.py
```

**Using Node.js:**
```bash
node server.js
```

### Accessing the App

Once the server is running, open your web browser and navigate to:
[http://localhost:3000](http://localhost:3000)

Your data will automatically read from and save to `data.json`.
*(Note: `data.json` is intentionally ignored by git to prevent your personal data from being uploaded to GitHub.)*