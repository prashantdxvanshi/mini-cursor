import ollama from 'ollama'
import util from 'node:util'
import child_process from 'node:child_process'
import os from 'os'
const plateform=os.platform();
const exec = util.promisify(child_process.exec);

 


async function myToolForCommandExecution({command}) {
   console.log("command to be executed ",command);
   try{
     const { stdout, stderr } = await exec(`${command}`);
      if(stderr){
        return `Error:${stderr}`
      }
      return `Sucess:${stdout}`
   }catch(err){
       return `Execution Failed: ${err.message}`
   }  
}

const tools = [
  {
    type: 'function',
    function: {
      name: 'myToolForCommandExecution',
      description: 'The tool takes shell/terminal command and execute it.',
      parameters: {
        type: 'object',
        required: ['command'],
        properties: {
          command: { type: 'string', description: 'this is the command to be executed' },
        },
      },
    },
  },
]

const messages = [
  {
    role: 'system',
  content: `you are a website builder ai agent.
  you have give only and only commands (supported by windows 11) not other text or guide only command like to be execute in terminal to create a website page full frontend from creating a folder to writing the content of the respective files to make the website fully functional.
  strictness: only give commands only 
`,
  },
  { role: 'user', 
    content: "make website page which shows cars riding" 
  },
 ]

const response = await ollama.chat({
  model: 'gpt-oss:120b-cloud',
  messages,
  tools,
  think: true,
})

messages.push(response.message)
console.log("messages is now ",messages);
if(response.message.tool_calls?.length) {
  // only recommended for models which only return a single tool call
  for (const call of response.message.tool_calls) {
    const args = call.function.arguments

    const result = await myToolForCommandExecution(args)

    console.log("Tool result:", result)

    messages.push({
      role: 'tool',
      tool_name: call.function.name,
      content: result,
    })
  }

  // generate the final response
  const finalResponse = await ollama.chat({ model: 'gpt-oss:120b-cloud', messages, tools, think: true })
  console.log(finalResponse.message.content)
}