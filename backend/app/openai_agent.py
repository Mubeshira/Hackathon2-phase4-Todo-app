# import os
# from groq import Groq
# from typing import List

# # Client initialization
# # Terminal mein $env:GROQ_API_KEY set hona chahiye
# client = Groq(api_key=os.getenv("GROQ_API_KEY"))

# def process_chat_request(user_message: str, history: List[dict]):
#     """
#     Groq AI se baat karne ka function jo history ko bhi samajhta hai.
#     """
#     try:
#         # System prompt taake AI ko pata ho wo kya hai
#         system_message = {
#             "role": "system", 
#             "content": "You are a helpful AI Todo Assistant. Use the provided conversation history to help the user manage their tasks."
#         }
        
#         # Messages array taiyar karna (System + History + Current Message)
#         messages = [system_message] + history

#         # Groq API Call
#         completion = client.chat.completions.create(
#             model="llama-3.3-70b-versatile",
#             messages=messages,
#             temperature=0.7,
#             max_tokens=1024,
#         )
        
#         return completion.choices[0].message.content
#     except Exception as e:
#         print(f"GROQ ERROR: {e}")
#         return "I'm sorry, I'm having trouble connecting to my AI brain right now."

# # Ye functions sirf main.py ki compatibility (import error se bachne) ke liye hain
# def get_or_create_assistant():
#     return "groq_assistant"

# def create_thread_with_history(history):
#     return "groq_thread"

# import os
# from groq import Groq
# from typing import List, Optional
# import json

# # Client initialization
# client = Groq(api_key=os.getenv("GROQ_API_KEY"))

# def process_chat_request(user_message: str, history: List[dict]):
#     """
#     Groq AI with Tool Calling capability to manage Todos.
#     """
#     try:
        
#         system_message = {
#     "role": "system", 
#     "content": """You are a smart Todo Assistant. 
#     If a user wants to add a task, you MUST start your response with 'ACTION_ADD_TASK: ' followed by the task title.
#     Example: ACTION_ADD_TASK: Cooking dinner
#     Do not say anything else if you are adding a task."""
# }
        
#         # Tool definition (AI ko rasta dikhana)
#         tools = [
#             {
#                 "type": "function",
#                 "function": {
#                     "name": "add_todo",
#                     "description": "Add a new todo task to the database",
#                     "parameters": {
#                         "type": "object",
#                         "properties": {
#                             "title": {"type": "string", "description": "The title of the task"}
#                         },
#                         "required": ["title"]
#                     }
#                 }
#             }
#         ]

#         messages = [system_message] + history + [{"role": "user", "content": user_message}]

#         # Groq API Call with Tools
#         response = client.chat.completions.create(
#             model="llama-3.3-70b-versatile",
#             messages=messages,
#             tools=tools,
#             tool_choice="auto"
#         )

#         response_message = response.choices[0].message
        
#         # Check if AI wants to call a tool
#         if response_message.tool_calls:
#             for tool_call in response_message.tool_calls:
#                 function_args = json.loads(tool_call.function.arguments)
#                 # Hum main.py mein ye check karenge aur task add karenge
#                 # Filhal hum AI ko signal bhej rahe hain ke tool call hua hai
#                 return f"ACTION_ADD_TASK: {function_args.get('title')}"

#         return response_message.content

#     except Exception as e:
#         print(f"GROQ ERROR: {e}")
#         return "I'm having trouble processing that request."

# # Compatibility functions
# def get_or_create_assistant(): return "groq_assistant"
# def create_thread_with_history(history): return "groq_thread"

# import os
# from groq import Groq
# from typing import List

# # Client initialization
# client = Groq(api_key=os.getenv("GROQ_API_KEY"))

# def process_chat_request(user_message: str, history: List[dict]):
#     """
#     Groq AI Agent for Task Management with Add and Delete capabilities.
#     """
#     try:
#         system_message = {
#             "role": "system", 
#             "content": """You are a smart Todo Assistant. You have special commands to manage tasks:
            
#             1. To ADD a task: You MUST start your reply with 'ACTION_ADD_TASK: ' followed by the task title.
#                Example: ACTION_ADD_TASK: Buy groceries
            
#             2. To DELETE a task: You MUST start your reply with 'ACTION_DELETE_TASK: ' followed by the task title.
#                Example: ACTION_DELETE_TASK: Buy groceries
            
#             If the user asks to see their tasks or just chat, respond normally.
#             Always check the context provided in the user message to see what tasks currently exist."""
#         }
        
#         # Combine system message, history, and current user message
#         messages = [system_message] + history + [{"role": "user", "content": user_message}]

#         # Groq API Call (Simple Text Response)
#         completion = client.chat.completions.create(
#             model="llama-3.3-70b-versatile",
#             messages=messages,
#             temperature=0.2, # Kam temperature taake AI instructions follow kare
#             max_tokens=1024,
#         )
        
#         return completion.choices[0].message.content

#     except Exception as e:
#         print(f"GROQ ERROR: {e}")
#         return "I'm having trouble processing that request."

# # Compatibility functions for main.py
# def get_or_create_assistant(): return "groq_assistant"
# def create_thread_with_history(history): return "groq_thread"




import os
from groq import Groq
from typing import List

# API Key check karein
API_KEY = os.getenv("GROQ_API_KEY")

# Client initialization
client = None
if API_KEY:
    client = Groq(api_key=API_KEY)

def process_chat_request(user_message: str, history: List[dict]):
    if not client:
        print("GROQ ERROR: API Key is missing.")
        return "System Error: GROQ_API_KEY not found."

    try:
        # --- IMPROVED SYSTEM MESSAGE ---
        # Ab AI ko pata hoga ke usne ID use karni hai jo context mein di gayi hai
        system_message = {
            "role": "system", 
            "content": """You are a Task Manager AI. Use the provided USER_TASKS_CONTEXT to find task IDs.
            
            COMMAND PROTOCOL (STRICT):
            1. To ADD: 'ACTION_ADD_TASK: Task Title'
            2. To DELETE: 'ACTION_DELETE_TASK: UUID_FROM_CONTEXT'
            3. To COMPLETE: 'ACTION_UPDATE_TASK: UUID_FROM_CONTEXT | status: done'
            4. To UNCOMPLETE: 'ACTION_UPDATE_TASK: UUID_FROM_CONTEXT | status: pending'
            5. To RENAME: 'ACTION_RENAME_TASK: UUID_FROM_CONTEXT | title: New Title'
            
            If the user's request doesn't match a task, ask for clarification. 
            If no action is needed, just chat normally."""
        }
        
        formatted_history = []
        for h in history:
            if isinstance(h, dict) and "role" in h and "content" in h:
                formatted_history.append(h)

        messages = [system_message] + formatted_history + [{"role": "user", "content": user_message}]

        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=messages,
            temperature=0.1, # Temperature low rakhi hai taake actions accurate hon
            max_tokens=150,
        )
        
        return completion.choices[0].message.content

    except Exception as e:
        print(f"GROQ DETAILED ERROR: {type(e).__name__} - {str(e)}")
        return f"AI Connection Error: {type(e).__name__}."

def get_or_create_assistant(): return "groq_assistant"
def create_thread_with_history(history): return "groq_thread"