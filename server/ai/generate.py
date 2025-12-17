import sys
import logging
import os

# Suppress overly verbose logs from libraries
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'
logging.getLogger("transformers").setLevel(logging.ERROR)

from transformers import pipeline, set_seed

def generate_description(prompt):
    try:
    # Initialize the generator
        # Using TinyLlama-1.1B-Chat-v1.0
        # This is a 1.1B parameter model trained on 3T tokens, very capable for its size.
        generator = pipeline('text-generation', model='TinyLlama/TinyLlama-1.1B-Chat-v1.0')
        
        set_seed(42)
        
      
        
        formatted_prompt = (
            "<|system|>\n"
            "You are a creative technical writer helping a developer write a project description. "
            "Write a concise, attractive summary inspired by the user's idea. Keep it to exactly two sentences.</s>\n"
            "<|user|>"
            f"{prompt}</s>\n"
            "<|assistant|>"
        )
        
        # Generate text
        result = generator(
            formatted_prompt, 
            max_new_tokens=200,   # Generate up to 200 new tokens
            num_return_sequences=1,
            truncation=True,
            do_sample=True,       # Creative sampling
            temperature=0.7,      # Good balance of creativity
            top_p=0.9,
            repetition_penalty=1.1
        )
        
        # The pipeline returns the full text including prompt. We need to strip it.
        full_text = result[0]['generated_text']
        
        # Extract only the assistant's part
        if "<|assistant|>" in full_text:
            output = full_text.split("<|assistant|>")[1].strip()
        else:
            output = full_text
            
        print(output)
        
    except Exception as e:
        # Print error to stderr so Node can catch it separately if needed
        print(f"Error: {str(e)}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Error: No prompt provided")
        sys.exit(1)
        
    user_prompt = sys.argv[1]
    # We prefix "This project is a" manually in the print output in Node if needed, 
    # but here we return the continuation.
    generate_description(user_prompt)
