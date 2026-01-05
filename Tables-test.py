import random
import sys

def display_welcome():
    """Display welcome message and instructions."""
    print("\n" + "=" * 50)
    print("      MATH TABLES PRACTICE".center(50))
    print("=" * 50)
    print("\nPractice multiplication tables from 1-20!")
    print("You can type 'exit' or 'quit' at any time to stop.\n")

def get_table_selection():
    """
    Get and validate table selection from user.
    Supports formats: single (5), list (5,12,16), range (1-5), mixed (5-8,12), or 'all'
    Returns list of table numbers.
    """
    while True:
        user_input = input("Which tables to practice? (1-20, e.g., '5' or '5,12,16' or '1-5' or 'all'): ").strip().lower()
        
        if user_input in ['exit', 'quit']:
            print("\nGoodbye!")
            sys.exit(0)
        
        if user_input == 'all':
            return list(range(1, 21))
        
        try:
            tables = []
            # Split by comma for multiple entries
            parts = user_input.split(',')
            
            for part in parts:
                part = part.strip()
                if '-' in part:
                    # Handle range (e.g., "5-10")
                    start, end = part.split('-')
                    start, end = int(start.strip()), int(end.strip())
                    if start < 1 or end > 20 or start > end:
                        raise ValueError("Range must be between 1-20 and start <= end")
                    tables.extend(range(start, end + 1))
                else:
                    # Handle single number
                    num = int(part)
                    if num < 1 or num > 20:
                        raise ValueError("Table must be between 1-20")
                    tables.append(num)
            
            if not tables:
                print("Please enter at least one table number.\n")
                continue
            
            # Remove duplicates and sort
            tables = sorted(list(set(tables)))
            print(f"Selected tables: {', '.join(map(str, tables))}\n")
            return tables
            
        except ValueError as e:
            print(f"Invalid input: {e}")
            print("Please try again (e.g., '5', '5,12,16', '1-5', or 'all')\n")

def get_question_count():
    """Get and validate number of questions from user."""
    while True:
        user_input = input("How many questions would you like to practice? (1-100): ").strip().lower()
        
        if user_input in ['exit', 'quit']:
            print("\nGoodbye!")
            sys.exit(0)
        
        try:
            count = int(user_input)
            if count < 1:
                print("Please enter a positive number.\n")
                continue
            if count > 100:
                print("Let's keep it reasonable! Maximum 100 questions.\n")
                continue
            return count
        except ValueError:
            print("Please enter a valid number.\n")

def generate_questions(tables, count):
    """
    Generate random multiplication questions.
    Returns list of tuples: [(table, multiplier), ...]
    """
    questions = []
    for _ in range(count):
        table = random.choice(tables)
        multiplier = random.randint(1, 10)
        questions.append((table, multiplier))
    return questions

def ask_question_and_check(num1, num2, question_num, total_questions):
    """
    Ask a single question and check the answer.
    Returns: (is_correct, should_exit)
    """
    print(f"\nQuestion {question_num} of {total_questions}: {num1} × {num2} = ?")
    user_input = input("Your answer (or type 'exit' to quit): ").strip().lower()
    
    if user_input in ['exit', 'quit']:
        return None, True
    
    try:
        user_answer = int(user_input)
        correct_answer = num1 * num2
        
        if user_answer == correct_answer:
            print("✓ Correct!")
            return True, False
        else:
            print(f"✗ Wrong. The correct answer is {correct_answer}.")
            return False, False
            
    except ValueError:
        print(f"Invalid input. The correct answer is {num1 * num2}.")
        return False, False

def display_score(correct, total):
    """Display final score with encouraging message."""
    print("\n" + "=" * 50)
    print("      RESULTS".center(50))
    print("=" * 50)
    
    percentage = (correct / total * 100) if total > 0 else 0
    print(f"\nYou got {correct} out of {total} correct! ({percentage:.0f}%)")
    
    # Encouraging messages based on performance
    if percentage == 100:
        print("🌟 Perfect score! Outstanding work!")
    elif percentage >= 90:
        print("🎉 Excellent job! You're a math star!")
    elif percentage >= 80:
        print("👍 Great work! Keep it up!")
    elif percentage >= 70:
        print("😊 Good effort! You're getting there!")
    elif percentage >= 50:
        print("💪 Keep practicing! You're improving!")
    else:
        print("📚 Don't give up! Practice makes perfect!")
    
    print()

def play_again():
    """Ask if user wants to play again."""
    while True:
        choice = input("Would you like to play again? (yes/no): ").strip().lower()
        if choice in ['yes', 'y']:
            return True
        elif choice in ['no', 'n', 'exit', 'quit']:
            return False
        else:
            print("Please enter 'yes' or 'no'.\n")

def main():
    """Main game loop."""
    display_welcome()
    
    try:
        while True:
            # Get user preferences
            tables = get_table_selection()
            question_count = get_question_count()
            
            # Generate questions
            questions = generate_questions(tables, question_count)
            
            # Quiz loop
            correct_count = 0
            questions_asked = 0
            
            print("\n" + "-" * 50)
            print("Let's begin! Type 'exit' anytime to stop.")
            print("-" * 50)
            
            for i, (num1, num2) in enumerate(questions, 1):
                is_correct, should_exit = ask_question_and_check(num1, num2, i, question_count)
                
                if should_exit:
                    # User wants to exit early
                    questions_asked = i - 1
                    break
                
                if is_correct:
                    correct_count += 1
                questions_asked = i
            
            # Display final score
            if questions_asked > 0:
                display_score(correct_count, questions_asked)
            
            # Ask to play again
            if not play_again():
                print("\n" + "=" * 50)
                print("Thanks for practicing! Keep up the great work!")
                print("=" * 50 + "\n")
                break
                
    except KeyboardInterrupt:
        print("\n\nProgram interrupted. Goodbye!")
        sys.exit(0)

if __name__ == "__main__":
    main()




