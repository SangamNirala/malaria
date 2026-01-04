import requests
import sys
import json
import uuid
from datetime import datetime

class ChatbotAPITester:
    def __init__(self, base_url="https://basic-llmtalk.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.session_id = f"test_session_{uuid.uuid4()}"

    def run_test(self, name, method, endpoint, expected_status, data=None, timeout=30):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}" if endpoint else self.api_url
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=timeout)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=timeout)

            print(f"Response Status: {response.status_code}")
            
            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"Response data: {json.dumps(response_data, indent=2)}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"Error response: {json.dumps(error_data, indent=2)}")
                except:
                    print(f"Error response text: {response.text}")
                return False, {}

        except requests.exceptions.Timeout:
            print(f"❌ Failed - Request timeout after {timeout} seconds")
            return False, {}
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test the root API endpoint"""
        return self.run_test("Root API Endpoint", "GET", "", 200)

    def test_chat_endpoint(self, message="Hello, this is a test message"):
        """Test the chat endpoint with a simple message"""
        data = {
            "message": message,
            "session_id": self.session_id
        }
        return self.run_test("Chat Endpoint", "POST", "chat", 200, data, timeout=60)

    def test_chat_endpoint_with_complex_message(self):
        """Test chat endpoint with a more complex message"""
        data = {
            "message": "Can you explain quantum computing in simple terms?",
            "session_id": self.session_id
        }
        return self.run_test("Chat Endpoint (Complex)", "POST", "chat", 200, data, timeout=60)

    def test_history_endpoint(self):
        """Test the history endpoint"""
        return self.run_test("History Endpoint", "GET", f"history/{self.session_id}", 200)

    def test_history_empty_session(self):
        """Test history endpoint with non-existent session"""
        empty_session = f"empty_session_{uuid.uuid4()}"
        return self.run_test("History Empty Session", "GET", f"history/{empty_session}", 200)

    def test_chat_invalid_data(self):
        """Test chat endpoint with invalid data"""
        data = {
            "invalid_field": "test"
        }
        return self.run_test("Chat Invalid Data", "POST", "chat", 422, data)

    def test_chat_empty_message(self):
        """Test chat endpoint with empty message"""
        data = {
            "message": "",
            "session_id": self.session_id
        }
        return self.run_test("Chat Empty Message", "POST", "chat", 200, data, timeout=60)

def main():
    print("🚀 Starting Chatbot API Tests...")
    print("=" * 50)
    
    tester = ChatbotAPITester()
    
    # Test sequence
    print(f"Using session ID: {tester.session_id}")
    
    # 1. Test root endpoint
    tester.test_root_endpoint()
    
    # 2. Test chat functionality
    success, response = tester.test_chat_endpoint()
    if success:
        print("✅ Basic chat functionality working")
    else:
        print("❌ Basic chat functionality failed")
    
    # 3. Test complex message
    tester.test_chat_endpoint_with_complex_message()
    
    # 4. Test history retrieval
    success, history = tester.test_history_endpoint()
    if success and isinstance(history, list):
        print(f"✅ History contains {len(history)} messages")
        for i, msg in enumerate(history):
            print(f"  Message {i+1}: {msg.get('role', 'unknown')} - {msg.get('content', '')[:50]}...")
    
    # 5. Test empty session history
    tester.test_history_empty_session()
    
    # 6. Test error handling
    tester.test_chat_invalid_data()
    
    # 7. Test edge case - empty message
    tester.test_chat_empty_message()
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())