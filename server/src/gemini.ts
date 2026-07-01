import { createOpenAI } from '@ai-sdk/openai';
import { generateText, stepCountIs, tool } from "ai";
import { z } from "zod"
import { listProjectFiles, readProjectFile, writeProjectFile } from "./projectFiles.js"

const apiKey = process.env.GEMINI_API_KEY;
console.log(apiKey);
if(!apiKey) console.log("api key not loaded");

const customOpenAI = createOpenAI({
  apiKey: apiKey || 'your-actual-api-key-here',

});

export async function generateWithGemini(prompt: string): Promise<string> {
  if (!apiKey) {
    return "Mock mode: GEMINI_API_KEY is not configured, so no files were changed.";
  }

    
  try {
    console.log(prompt)
      const {text} = await generateText({
    model: customOpenAI("gpt-4o"),
    prompt,
    maxRetries:2,
    stopWhen:stepCountIs(10),
    tools:  {
      listProjectFiles: tool({
        description: 'list the files present in the project folder of the project',
        inputSchema: z.object({}),
        execute: async ()=>{ 
          console.log("executed the tool");
          return await listProjectFiles()}
      }),
      readFile: tool({
        description: 'gives the content of the file',
        inputSchema: z.object({path:z.string()}),
        execute: async ({path})=>{ 
          console.log("executed the readfile tool-",path);
          return await readProjectFile(path)}
      }),
      writeFile: tool({
        description: 'write content to the file,full content will be replaced',
        inputSchema: z.object({path:z.string(),content:z.string().describe("content that will be in the file")}),
        execute: async ({path,content})=>{ 
          console.log("executed the write file tool-",path,content);
          return await writeProjectFile(path,content)}
      })
      
    },
  
  });
  //console.log("text form the llm-",response.steps[response.steps.length-1].content[response.steps[0].content.length-1])
  //console.log("whole response-",response);
  console.log("text from the response",text)
  return text;
  } catch (error) {
    console.log("error on calling the llm-",error);
    return "error on the llm call"
    
  }


}
