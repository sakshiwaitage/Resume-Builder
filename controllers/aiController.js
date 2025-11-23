import Resume from "../models/Resume.js";
import ai from "../configs/ai.js";

// Enhance Professional Summary
export const enhanceProfessionalSummary = async (req, res) => {
    try {
        const { userContent } = req.body;

        if (!userContent) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        const response = await ai.chat.completions.create({
            model: process.env.OPENAI_MODEL,
            messages: [
                {
                    role: "system",
                    content:
                        "You are an expert in resume writing. Enhance the professional summary into 1–2 ATS-friendly sentences highlighting skills, experience & career goals. Return only the improved text."
                },
                { role: "user", content: userContent }
            ],
        });

        const enhanceContent = response.choices[0].message.content.trim();
        return res.status(200).json({ enhanceContent });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

// Enhance Job Description
export const enhanceJobDescription = async (req, res) => {
    try {
        const { userContent } = req.body;

        if (!userContent) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        const response = await ai.chat.completions.create({
            model: process.env.OPENAI_MODEL,
            messages: [
                {
                    role: "system",
                    content:
                        "You are an expert in resume writing. Enhance the job description into 1–2 strong sentences using action verbs, achievements, metrics & ATS-friendly phrasing. Return only the improved text."
                },
                { role: "user", content: userContent }
            ],
        });

        const enhanceContent = response.choices[0].message.content.trim();
        return res.status(200).json({ enhanceContent });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

// Upload resume → extract structured data
export const uploadResume = async (req, res) => {
    try {
        const { resumeText, title } = req.body;
        const userId = req.userId;

        if (!resumeText) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        const systemPrompt = "You are an expert AI agent that extracts structured JSON data from resumes.";
        const userPrompt = `
        Extract data from the following resume and return ONLY valid JSON (no explanation):

        {
            "professional_summary": "",
            "skills": [],
            "personal_info": {
                "image": "",
                "full_name": "",
                "profession": "",
                "email": "",
                "phone": "",
                "location": "",
                "linkedin": "",
                "website": ""
            },
            "experience": [
                {
                    "company": "",
                    "position": "",
                    "start_date": "",
                    "end_date": "",
                    "description": "",
                    "is_current": false
                }
            ],
            "projects": [
                {
                    "name": "",
                    "type": "",
                    "description": ""
                }
            ],
            "education": [
                {
                    "institution": "",
                    "degree": "",
                    "field": "",
                    "graduation_date": "",
                    "gpa": ""
                }
            ]
        }

        Resume text:
        ${resumeText}
        `;

        const response = await ai.chat.completions.create({
            model: process.env.OPENAI_MODEL,
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt }
            ],
            response_format: { type: "json_object" },
        });

        const extractedData = JSON.parse(response.choices[0].message.content);

        const newResume = await Resume.create({
            userId,
            title,
            ...extractedData,
        });

        return res.status(200).json({ resumeId: newResume._id });

    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};
