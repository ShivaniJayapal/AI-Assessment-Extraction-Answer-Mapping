# VedaAI — Exam Checker

A web application that helps teachers review handwritten answer sheets by uploading a **question paper** and a **student answer sheet**. The application extracts questions and answers, maps them, and highlights the corresponding answer region.

## ✨ Features

* 📄 Upload question paper (PDF/images)
* ✍️ Upload handwritten answer sheet (PDF/images)
* 🔍 Extract questions and handwritten answers using Gemini Vision
* 🔗 Map answers to the correct questions
* 🎯 Highlight the exact answer region on the answer sheet
* 🔢 Preserve original question order
* 🧩 Support sub-questions and out-of-order answers
* 📑 Handle unanswered and multi-page answers
* ⚠️ Identify unmatched answers

## 🛠️ Tech Stack

* **Next.js 14** — App Router
* **TypeScript**
* **Tailwind CSS**
* **Google Gemini Vision**
* **PDF/Image Processing**
* **Vercel** — Deployment

## 🚀 Run Locally

```bash
npm install
```

Create `.env.local`:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Run the application:

```bash
npm run dev
```

Open **http://localhost:3001**

## ☁️ Deployment

Deploy to **Vercel** and add `GEMINI_API_KEY` under:

**Project Settings → Environment Variables**

> Keep the API key server-side and never commit it to GitHub.

## 🎯 Assignment

Build a web page that allows a teacher to upload:

1. A question paper
2. One student's handwritten answer sheet

The application extracts the questions and answers, displays them side by side, and **highlights the exact answer region when a question is selected**.

## 📌 Scope

This project focuses on **question extraction, answer extraction, answer mapping, and region highlighting**. It does not perform AI-based grading or feedback.
