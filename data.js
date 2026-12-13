/*
  EDIT THIS FILE TO CHANGE YOUR PORTFOLIO.
  Every section reads its content from here.
*/
window.SITE = {
  name: "Anit Aryan Paikaray",
  role: "Web developer and AI engineer",
  tagline: "I build fast web products and the machine learning behind them, from the interface to the model.",
  status: "Open to internships and junior roles",
  email: "anit.connects@gmail.com",
  location: "Bhubaneswar",          // shown next to the live clock
  timezone: "Asia/Kolkata",
    resume: "resume.pdf",         // the PDF file name (put it in the same folder as index.html)
  resumeLine: "Write one or two lines to go with the button: the role you want and what you can start doing.",  socials: [

    { name: "Kaggle",   url: "https://www.kaggle.com/anitaryanpaikaray",       icon: "", code: "import kaggle", note: "Notebooks and competitions" },
    { name: "LeetCode", url: "https://leetcode.com/u/Anit_Aryan_Paikaray/",      icon: "", code: "two_sum(a, t)", note: "Problem solving practice" },
    { name: "GitHub",   url: "https://github.com/AnitAryanPaikaray",       icon: "", code: "git push -u",   note: "My code and projects" },
    { name: "LinkedIn", url: "https://www.linkedin.com/in/anitaryanpaikaray/", icon: "", code: "connect(me)",   note: "Experience and contact" }
  ],

  /* GitHub: projects load live from your public repos.
     A repo shows as LIVE when its "Website" field is filled in
     (repo page > About > gear icon > Website). */
  github: {
    username: "your-github-username",
    onlyTopic: ""               // "" = all repos, or e.g. "portfolio" to show only tagged repos
  },

  hiddenRepos: [],              // exact repo names to hide, e.g. ["old-test"]

  /* Restyle one repo. Lower order = shown first. */
  projectOverrides: {
    // "my-repo": { title: "Nice title", description: "One clear sentence.", order: 1 }
  },

  /* Projects that are not on GitHub */
  extraProjects: [
    // { title: "Name", description: "What it does.", live: "https://...", code: "https://github.com/...", language: "Python", order: 2 }
  ],

  homeProjectCount: 3,          // how many live projects show on Home

  internships: [
    {
      role: "Machine learning intern",
      company: "Company name",
      url: "",
      period: "Jun 2026 to Aug 2026",
      location: "Remote",
      points: [
        "Replace this with one specific thing you built or improved.",
        "Add a number if you have one: faster, cheaper, more accurate.",
        "Name the tools you used."
      ]
    },
    {
      role: "Web developer intern",
      company: "Another company",
      url: "",
      period: "Jan 2026 to Mar 2026",
      location: "On-site",
      points: [
        "Say what the team needed and what you delivered.",
        "Mention what you learned that you now use in your own projects."
      ]
    }
  ],

  about: {
    photo: "",                  // e.g. "me.jpg" (put the file in this folder)
    paragraphs: [
      "Write two or three short paragraphs. Say who you are, what you build, and what you want to work on next.",
      "Add one real detail that is yours: a project you are proud of, a problem you like solving, or something you are learning right now."
    ],
    skills: [
      { group: "AI and data", items: ["Python", "PyTorch", "scikit-learn", "LLM apps", "SQL"] },
      { group: "Web", items: ["JavaScript", "TypeScript", "React", "Node.js", "REST APIs"] },
      { group: "Tools", items: ["Git and GitHub", "Linux", "Docker", "Cloudflare"] }
    ],
    education: [
      { title: "B.Tech in Computer Science", place: "Your college", period: "2022 to 2026" }
    ]
  },

  /* Other links (GitHub is added automatically). Empty ones are hidden. */
  links: [
    { label: "LinkedIn", url: "" },
    { label: "X", url: "" }
  ]
};