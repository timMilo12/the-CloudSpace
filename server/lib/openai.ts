import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = process.env.OPENAI_API_KEY 
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

export async function generateTextRecordName(content: string): Promise<string> {
  // Fallback function for when OpenAI is not available
  const fallbackName = () => {
    const firstLine = content.split('\n')[0].trim();
    const sanitized = firstLine
      .replace(/[<>]/g, '') // Remove potential HTML tags
      .substring(0, 60);
    return sanitized || "Untitled Text Record";
  };

  // If no API key, use fallback immediately
  if (!openai) {
    console.warn("OpenAI API key not configured, using fallback naming");
    return fallbackName();
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a helpful assistant that creates short, descriptive names (3-6 words max) for text snippets. Respond with ONLY the name, no quotes or extra text."
        },
        {
          role: "user",
          content: `Create a short descriptive name for this text:\n\n${content.substring(0, 500)}`
        }
      ],
      max_completion_tokens: 50,
    });

    const name = response.choices[0].message.content?.trim();
    const sanitized = (name || "Untitled Text Record")
      .replace(/[<>]/g, '') // Remove potential HTML tags
      .substring(0, 100);
    
    return sanitized;
  } catch (error) {
    console.error("OpenAI error:", error);
    return fallbackName();
  }
}
