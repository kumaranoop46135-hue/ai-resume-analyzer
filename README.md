<<<<<<< HEAD
# ai-resume-analyzer
=======
# ResumeIQ – AI Resume Analyzer

ResumeIQ is a simple web app that helps people understand how their resume may look to a recruiter or an Applicant Tracking System (ATS). Upload a resume, choose the job role you are interested in, and let Gemini AI give you practical feedback.

This project was made for **SIP Assignment 2: AI Tools & Automation**.

## What can ResumeIQ do?

- Read resumes in **PDF, DOCX, and TXT** formats.
- Give an overall resume score and a short summary.
- Review how well the resume matches the job role you enter.
- Point out strengths and areas that could be improved.
- Check which relevant ATS keywords are present or missing.
- Suggest clearer resume bullet points.
- Give a short list of next steps to improve the resume.
- Let you print or save the results as a PDF using your browser's print option.

You can also use the app without entering a target job role. The feedback will then be more general.

## What you need before starting

Please install these first:

1. **Node.js 18 or newer** – this is used to run the app.
2. **A Gemini API key** – you can create one in [Google AI Studio](https://aistudio.google.com/apikey).
3. **Visual Studio Code** (recommended) – to open and work with the project files.

## Run the project on your computer

### 1. Open the project

Extract the project ZIP file. Open the extracted `ai-resume-analyzer` folder in Visual Studio Code.

### 2. Install the required packages

Open the VS Code terminal (**Terminal → New Terminal**) and run:

```bash
npm install
```

Wait until the installation finishes.

### 3. Add your Gemini API key

In the main project folder, find the file named `.env.example`. Make a copy of it and name the copy `.env`.

Open `.env` and add your own key:

```env
GEMINI_API_KEY=paste_your_gemini_api_key_here
PORT=3000
```

Replace the example text with your real Gemini API key. Do not add quotation marks around the key.

**Keep your API key private.** Do not put it in `public/script.js`, HTML files, screenshots, or GitHub. The `.gitignore` file is set up to keep `.env` out of Git.

### 4. Start ResumeIQ

In the VS Code terminal, run:

```bash
npm start
```

When the server starts, open this address in your browser:

```text
http://localhost:3000
```

To stop the server, return to the terminal and press `Ctrl + C`.

## How to use the app

1. Open ResumeIQ in your browser.
2. Upload your resume (PDF, DOCX, or TXT; maximum file size is 5 MB).
3. Enter a target job role if you have one, such as `Junior DevOps Engineer`.
4. Choose your experience level.
5. Select **Analyze my resume**.
6. Read the score, strengths, improvements, ATS keywords, and suggested next steps.

For useful feedback, choose a job role that matches the kind of work you are applying for.

## Project files

```text
ai-resume-analyzer/
├── public/
│   ├── index.html    # The web page structure
│   ├── style.css     # The look and layout of the website
│   └── script.js     # Browser-side upload and results logic
├── server.js         # Backend, file reading, and Gemini API request
├── package.json      # Project details and required packages
├── package-lock.json # Exact package versions installed by npm
├── .env.example      # Example environment settings
├── .gitignore        # Keeps private and unnecessary files out of Git
└── README.md         # This guide
```

## Tools and technologies

- **HTML, CSS, and JavaScript** for the website.
- **Node.js and Express** for the backend server.
- **Google Gemini API** for resume feedback.
- **Mammoth** to extract text from DOCX files.
- **PDF.js** to extract text from PDF files.
- **Multer** to receive uploaded files.
- **dotenv** to read the private API key from `.env`.

## Upload the project to GitHub

First, create an empty repository on GitHub. Then open the project folder in the terminal and run these commands. Replace the example repository URL with your own:

```bash
git init
git add .
git commit -m "Add ResumeIQ AI Resume Analyzer"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

Before pushing, check that `.env` is not included. Never upload your Gemini API key to GitHub.

## Put the app online

The app is ready for Vercel deployment. Vercel detects the Express app exported from `server.js` and runs it as a serverless function. Static files in `public/` are served by Vercel.

Use these settings when the hosting service asks for them:

- **Install/build command:** `npm install`
- **Start command:** `npm start`
- **Environment variable:** `GEMINI_API_KEY` – add your Gemini key in the host's private environment-variable settings.

Do not upload your local `.env` file. Add the key securely through the hosting dashboard. After deployment, open the live website and test it with a resume.

## A few things to keep in mind

- Resume files are processed in memory for the analysis request. This app does not save uploaded resumes to its own storage.
- The app can extract selectable text from PDFs. A scanned PDF that is only a picture may not contain readable text; use a text-based PDF or DOCX if extraction fails.
- The resume score is only guidance. It is not a promise of getting an interview or a job.
- Read AI suggestions carefully. Only use skills, achievements, dates, and numbers that are true for you.
- Gemini API usage may be subject to Google's limits and terms.

## SIP assignment submission checklist

- [ ] Push the project to GitHub and copy the repository link.
- [ ] Deploy the app and copy the live website link.
- [ ] Take 2–3 screenshots showing the working application and its analysis results.
- [ ] Test at least one PDF and one DOCX resume before submission.

---

**Made for learning and demonstrating how AI can help improve a resume.**
>>>>>>> a206e87 (Initial ResumeIQ project)
