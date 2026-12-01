import { FileNode, FolderTemplateId, LabImage } from '../types/workspace';

export const DEFAULT_INDEX_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="style.css">
    <title>Document</title>
</head>
<body>

</body>
</html>`;

export const DEFAULT_STYLE_CSS = `/* Write your CSS styles here */
body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    margin: 0;
    padding: 24px;
    background-color: #ffffff;
    color: #1f2937;
}
`;

export const SAMPLE_WEBPAGE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="style.css">
    <title>PTU Department Webpage</title>
</head>
<body>
    <header class="hero">
        <div class="hero-content">
            <span class="badge">Puducherry Technological University</span>
            <h1>Web Technologies Lab</h1>
            <p>Designing responsive, clean HTML5 & CSS3 web applications for practical records.</p>
        </div>
    </header>

    <main class="container">
        <section class="card">
            <img src="images/campus.jpg" alt="PTU Campus" class="card-img">
            <div class="card-body">
                <h2>About the Lab</h2>
                <p>Organize each practical program in its own folder, preview live changes instantly, and export your rendered output directly as a PNG image for your lab record.</p>
                <div class="tags">
                    <span>HTML5</span>
                    <span>CSS3</span>
                    <span>Flexbox</span>
                    <span>Responsive</span>
                </div>
            </div>
        </section>

        <section class="highlights">
            <div class="stat-box">
                <h3>01</h3>
                <p>Structured HTML Semantics</p>
            </div>
            <div class="stat-box">
                <h3>02</h3>
                <p>Modern CSS Layouts</p>
            </div>
            <div class="stat-box">
                <h3>03</h3>
                <p>Record-Ready Output PNG</p>
            </div>
        </section>
    </main>
</body>
</html>`;

export const SAMPLE_WEBPAGE_CSS = `* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background-color: #f4f7fb;
    color: #1e293b;
    line-height: 1.6;
}

.hero {
    background: linear-gradient(135deg, #0b3b68 0%, #007acc 100%);
    color: #ffffff;
    padding: 36px 24px;
    text-align: center;
}

.badge {
    display: inline-block;
    background: rgba(255, 255, 255, 0.18);
    padding: 4px 12px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.4px;
    margin-bottom: 10px;
}

.hero h1 {
    font-size: 28px;
    margin-bottom: 8px;
}

.hero p {
    font-size: 14px;
    opacity: 0.92;
    max-width: 520px;
    margin: 0 auto;
}

.container {
    max-width: 720px;
    margin: 24px auto;
    padding: 0 20px 32px;
}

.card {
    background: #ffffff;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 4px 18px rgba(15, 23, 42, 0.08);
    border: 1px solid #e2e8f0;
    margin-bottom: 20px;
}

.card-img {
    width: 100%;
    height: 200px;
    object-fit: cover;
    display: block;
}

.card-body {
    padding: 20px;
}

.card-body h2 {
    font-size: 18px;
    color: #0b3b68;
    margin-bottom: 8px;
}

.card-body p {
    font-size: 14px;
    color: #475569;
    margin-bottom: 14px;
}

.tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.tags span {
    background: #e0f2fe;
    color: #0369a1;
    font-size: 12px;
    font-weight: 600;
    padding: 4px 10px;
    border-radius: 6px;
}

.highlights {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
}

.stat-box {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    padding: 16px;
    text-align: center;
}

.stat-box h3 {
    color: #007acc;
    font-size: 20px;
    margin-bottom: 4px;
}

.stat-box p {
    font-size: 12px;
    color: #475569;
    font-weight: 500;
}
`;

export const BUILT_IN_IMAGES: LabImage[] = [
  {
    id: 'img-campus',
    name: 'campus.jpg',
    url: '/images/campus.jpg',
    isBuiltIn: true,
    description: 'University Campus Building',
  },
  {
    id: 'img-coding',
    name: 'coding.jpg',
    url: '/images/coding.jpg',
    isBuiltIn: true,
    description: 'Developer Desk Workspace',
  },
  {
    id: 'img-nature',
    name: 'nature.jpg',
    url: '/images/nature.jpg',
    isBuiltIn: true,
    description: 'Lotus Pond Sunrise',
  },
  {
    id: 'img-tech-banner',
    name: 'tech-banner.jpg',
    url: '/images/tech-banner.jpg',
    isBuiltIn: true,
    description: 'Blue Tech Hero Banner',
  },
];

export const INITIAL_FILES: FileNode[] = [
  {
    id: 'folder-my-webpage',
    name: 'my-webpage',
    type: 'folder',
    parentId: null,
  },
  {
    id: 'file-my-webpage-index',
    name: 'index.html',
    type: 'file',
    parentId: 'folder-my-webpage',
    language: 'html',
    content: DEFAULT_INDEX_HTML,
  },
  {
    id: 'file-my-webpage-style',
    name: 'style.css',
    type: 'file',
    parentId: 'folder-my-webpage',
    language: 'css',
    content: DEFAULT_STYLE_CSS,
  },
];

export interface FolderTemplateInfo {
  id: FolderTemplateId;
  label: string;
  description: string;
  files: Array<{ name: string; language: 'html' | 'css' | 'javascript'; content: string }>;
}

export const FOLDER_TEMPLATES: FolderTemplateInfo[] = [
  {
    id: 'html-css',
    label: 'HTML + CSS Starter',
    description: 'Creates index.html and style.css ready for a new lab program.',
    files: [
      {
        name: 'index.html',
        language: 'html',
        content: DEFAULT_INDEX_HTML,
      },
      {
        name: 'style.css',
        language: 'css',
        content: DEFAULT_STYLE_CSS,
      },
    ],
  },
  {
    id: 'empty',
    label: 'Empty Folder',
    description: 'Creates an empty folder so you can add custom files manually.',
    files: [],
  },
  {
    id: 'timetable',
    label: 'Class Timetable (Table Lab)',
    description: 'HTML table experiment with styled headers, borders, and alternating rows.',
    files: [
      {
        name: 'index.html',
        language: 'html',
        content: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="style.css">
    <title>Class Timetable</title>
</head>
<body>
    <div class="wrapper">
        <h1>Department of CSE — Weekly Timetable</h1>
        <p class="subtitle">Semester IV · B.Tech Computer Science & Engineering</p>

        <table>
            <thead>
                <tr>
                    <th>Day</th>
                    <th>09:00 - 10:00</th>
                    <th>10:00 - 11:00</th>
                    <th>11:15 - 12:15</th>
                    <th>01:30 - 03:30</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td class="day">Monday</td>
                    <td>Web Tech</td>
                    <td>DBMS</td>
                    <td>Operating Systems</td>
                    <td class="lab">Web Tech Lab</td>
                </tr>
                <tr>
                    <td class="day">Tuesday</td>
                    <td>Algorithms</td>
                    <td>Computer Networks</td>
                    <td>DBMS</td>
                    <td class="lab">DBMS Lab</td>
                </tr>
                <tr>
                    <td class="day">Wednesday</td>
                    <td>Operating Systems</td>
                    <td>Web Tech</td>
                    <td>Mathematics</td>
                    <td>Seminar / Library</td>
                </tr>
                <tr>
                    <td class="day">Thursday</td>
                    <td>Computer Networks</td>
                    <td>Algorithms</td>
                    <td>Web Tech</td>
                    <td class="lab">OS Lab</td>
                </tr>
                <tr>
                    <td class="day">Friday</td>
                    <td>DBMS</td>
                    <td>Operating Systems</td>
                    <td>Algorithms</td>
                    <td>Mini Project</td>
                </tr>
            </tbody>
        </table>
    </div>
</body>
</html>`,
      },
      {
        name: 'style.css',
        language: 'css',
        content: `body {
    font-family: 'Segoe UI', Tahoma, sans-serif;
    background: #f8fafc;
    color: #1e293b;
    padding: 28px 20px;
    margin: 0;
}

.wrapper {
    max-width: 780px;
    margin: 0 auto;
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 10px;
    padding: 24px;
    box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06);
}

h1 {
    text-align: center;
    font-size: 20px;
    color: #0f172a;
    margin: 0 0 4px;
}

.subtitle {
    text-align: center;
    font-size: 13px;
    color: #64748b;
    margin: 0 0 20px;
}

table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
}

th, td {
    border: 1px solid #cbd5e1;
    padding: 10px 12px;
    text-align: center;
}

thead th {
    background-color: #0b3b68;
    color: #ffffff;
    font-weight: 600;
}

tbody tr:nth-child(even) {
    background-color: #f1f5f9;
}

.day {
    font-weight: 700;
    color: #0b3b68;
    background-color: #e0f2fe;
}

.lab {
    font-weight: 600;
    color: #047857;
    background-color: #ecfdf5;
}
`,
      },
    ],
  },
  {
    id: 'registration-form',
    label: 'Student Registration Form',
    description: 'Styled HTML5 form with inputs, dropdowns, radio buttons, and submit styling.',
    files: [
      {
        name: 'index.html',
        language: 'html',
        content: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="style.css">
    <title>Student Registration Form</title>
</head>
<body>
    <div class="form-card">
        <div class="form-header">
            <h1>Student Workshop Registration</h1>
            <p>Puducherry Technological University · Web Dev Club</p>
        </div>
        <form>
            <div class="field-row">
                <div class="field">
                    <label for="name">Full Name</label>
                    <input type="text" id="name" placeholder="e.g., Arjun Kumar" value="Arjun Kumar">
                </div>
                <div class="field">
                    <label for="reg">Register Number</label>
                    <input type="text" id="reg" placeholder="e.g., 23CS0142" value="23CS0142">
                </div>
            </div>

            <div class="field-row">
                <div class="field">
                    <label for="dept">Department</label>
                    <select id="dept">
                        <option selected>Computer Science & Engineering</option>
                        <option>Information Technology</option>
                        <option>Electronics & Communication</option>
                        <option>Electrical & Electronics</option>
                    </select>
                </div>
                <div class="field">
                    <label for="email">College Email</label>
                    <input type="email" id="email" value="arjun.cse@ptuniv.edu.in">
                </div>
            </div>

            <div class="field">
                <label>Preferred Track</label>
                <div class="radio-group">
                    <label><input type="radio" name="track" checked> Frontend (HTML/CSS)</label>
                    <label><input type="radio" name="track"> JavaScript</label>
                    <label><input type="radio" name="track"> Full Stack</label>
                </div>
            </div>

            <button type="submit" class="submit-btn">Register Now</button>
        </form>
    </div>
</body>
</html>`,
      },
      {
        name: 'style.css',
        language: 'css',
        content: `* {
    box-sizing: border-box;
}

body {
    font-family: 'Segoe UI', Tahoma, sans-serif;
    background: #eef2f7;
    margin: 0;
    padding: 28px 16px;
    color: #1e293b;
}

.form-card {
    max-width: 580px;
    margin: 0 auto;
    background: #ffffff;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08);
    border: 1px solid #dbe4ee;
}

.form-header {
    background: linear-gradient(120deg, #0b3b68, #007acc);
    color: #ffffff;
    padding: 20px 24px;
}

.form-header h1 {
    font-size: 20px;
    margin: 0 0 4px;
}

.form-header p {
    font-size: 13px;
    margin: 0;
    opacity: 0.9;
}

form {
    padding: 22px 24px;
}

.field-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
}

.field {
    margin-bottom: 16px;
}

label {
    display: block;
    font-size: 12px;
    font-weight: 600;
    color: #334155;
    margin-bottom: 6px;
}

input[type="text"],
input[type="email"],
select {
    width: 100%;
    padding: 9px 11px;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    font-size: 13px;
    color: #0f172a;
    background: #ffffff;
}

.radio-group {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
    padding-top: 4px;
}

.radio-group label {
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: 500;
    margin: 0;
}

.submit-btn {
    width: 100%;
    background: #007acc;
    color: #ffffff;
    border: none;
    padding: 11px;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
}
`,
      },
    ],
  },
  {
    id: 'profile-card',
    label: 'Student Profile Webpage',
    description: 'Personal portfolio card featuring a banner image, bio, and skills list.',
    files: [
      {
        name: 'index.html',
        language: 'html',
        content: SAMPLE_WEBPAGE_HTML,
      },
      {
        name: 'style.css',
        language: 'css',
        content: SAMPLE_WEBPAGE_CSS,
      },
    ],
  },
];
