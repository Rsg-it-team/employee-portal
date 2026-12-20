/* =========================================================
   Policies & Tips & Docs
   departments → groups ("Policies", "Tips & Docs", or any name) → items (documents)

   A document is either
     { "title": "Leave Policy 2026", "file": "assets/docs/hr/leave-policy-2026.pdf", "new": true }
       → a file inside assets/docs/ shown in the full-page viewer (PDF, Word, Excel, PowerPoint)
     { "title": "Expense Claim Form", "url": "https://rsghq.sharepoint.com/..." }
       → a link (opens in a new tab)
   "new": true shows an orange NEW badge. The "title" is also the hover tooltip.

   To add a department, copy one whole { "name": ..., "groups": [...] } block,
   paste it after the last one, put a comma between the blocks, and change the name.
   ========================================================= */
window.RSG_POLICIES = {
  departments: [
    {
      name: "Information Technology",
      groups: [
        {
          name: "Policies",
          items: [
            {
              title: "Sample document (replace me)",
              file: "assets/docs/IT/sample-document.pdf",
              new: true,
            },
            {
              title: "RSG_SP_IT_26_V1",
              file: "assets/docs/IT/RSG_SP_IT_26_V1.pdf",
              new: true,
            },
          ],
        },
        {
          name: "Tips & Docs",
          items: [
            {
              title: "File Sharing – OneDrive Guide",
              url: "https://support.microsoft.com/en-us/onedrive",
            },
          ],
        },
      ],
    },
    {
      name: "Human Resources",
      groups: [
        {
          name: "Policies",
          items: [
            {
              title: "RSG_SP_HR_26_V1",
              file: "assets/docs/HR/RSG_SP_HR_26_V1.pdf",
              new: true,
            },
          ],
        },
        {
          name: "Tips & Docs",
          items: [],
        },
      ],
    },
    {
      name: "Finance",
      groups: [
        {
          name: "Policies",
          items: [
            {
              title: "RSG_SP_Fin_26_V1",
              file: "assets/docs/Finance/RSG_SP_Fin_26_V1.pdf",
              new: true,
            },
          ],
        },
        {
          name: "Tips & Docs",
          items: [],
        },
      ],
    },
    {
      name: "Procurement",
      groups: [
        {
          name: "Policies",
          items: [
            {
              title: "RSG_SP_Proc_26_V1",
              file: "assets/docs/Procurement/RSG_SP_Proc_26_V1.pdf",
              new: true,
            },
          ],
        },
        {
          name: "Tips & Docs",
          items: [],
        },
      ],
    },
    {
      name: "Facilities & Operations",
      groups: [
        {
          name: "Policies",
          items: [
            {
              title: "RSG_SP_ FM_26_V1",
              file: "assets/docs/FM/RSG_SP_ FM_26_V1.pdf",
              new: true,
            },
          ],
        },
        {
          name: "Tips & Docs",
          items: [],
        },
      ],
    },
    {
      name: "MarCom",
      groups: [
        {
          name: "Policies",
          items: [
            {
              title: "RSG_SP_MarCom_26_V1",
              file: "assets/docs/Marcom/RSG_SP_MarCom_26_V1.pdf",
              new: true,
            },
          ],
        },
        {
          name: "Tips & Docs",
          items: [],
        },
      ],
    },
    {
      name: "Operations",
      groups: [
        {
          name: "Policies",
          items: [
            {
              title: "Swimming Pool Operation and Usage Policy",
              file: "assets/docs/Operation/Swimming Pool Operation and Usage Policy.pdf",
              new: true,
            },
          ],
        },
        {
          name: "Tips & Docs",
          items: [],
        },
      ],
    },
    {
      name: "Corporate Communication",
      groups: [
        {
          name: "Policies",
          items: [],
        },
        {
          name: "Tips & Docs",
          items: [],
        },
      ],
    },
  ],
};
