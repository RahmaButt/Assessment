SupportLens - Local Dashboard + AI Chat


Prerequisites
-Languages: Python 3.11 or newer, Node 18+/npm 10+. 

Setup on another machine
1. `git clone <repo-url>` (replace with the real repository path) and `cd` into the project root.  
2. Verify that the tree contains `Backend/`, `Frontend/`, and this `README.txt`.


Backend instructions
1. `cd Backend`
2. `python -m venv .venv`
3. Activate the virtual environment:
   - Windows: `.\.venv\Scripts\activate`
   - macOS/Linux: `source .venv/bin/activate`



4. Install dependencies:
   ```
   pip install -r requirements.txt
   ```
5. Create or update `.env` (a template at `Backend/.env` already exists). Set at least:
   ```
   GROQ_API_KEY=your-groq-key          
   GROQ_MODEL=llama-3.1-8b-instant    
   ```
   When `GROQ_API_KEY` is missing, the backend logs a warning, uses heuristic classification, and returns the fallback response.

6. Start the API:
   ```
   uvicorn app.main:app --reload
   ```
   The app listens on http://localhost:8000.



Frontend instructions
1. In a separate terminal, `cd Frontend`
2. Install npm dependencies:
   ```
   npm install
   ```
3. Start the dev server:
   ```
   npm run dev -- --host 0.0.0.0
   ```
4. Open http://localhost:5173/ to interact with the chat UI. The links in the header switch between Chat, Dashboard, and Traces.




