# Resume Builder

I apply to a lot of roles, and every one deserves a resume that fits it. Rewriting a Word doc each time was slow and kept breaking the formatting, so I built this instead.

All of my experience lives in one master JSON file. For each job I pick a headline, a short summary, 12 skills, and the bullets that matter for that role. Then one command turns it into a designed, two-page PDF.

It stays ATS-friendly (single column, real text, no images or text boxes) while still looking like it came from a person with taste.

## How it works

1. `examples/master.json` holds everything: contact info, every job, and every bullet I've written.
2. `tailor.py` copies the master and keeps only what fits the role. You choose bullets by a short keyword, so you never retype them.
3. `build-resume-pdf.js` renders the result to HTML with Bebas Neue + Inter and prints it to PDF with headless Chrome.

## Run it

```bash
python3 tailor.py                                # writes examples/acme.json
node build-resume-pdf.js examples/acme.json      # writes examples/Alex_Rivera_Acme.pdf
node build-resume-pdf.js examples/master.json --public   # copy without the phone number
```

Requires Node and Google Chrome (macOS path is set in the script). The example data is made up.

## Built with

Claude Code, Node, Python, and headless Chrome. Fonts: Bebas Neue and Inter, both under the SIL Open Font License.
