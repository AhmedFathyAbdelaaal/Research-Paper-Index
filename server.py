import http.server
import socketserver
import json
import os

PORT = int(os.environ.get('PORT', 3000))
DATA_FILE = os.environ.get('DATA_FILE', 'data.json')
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'captionato')

# Initialize data.json with an empty array if it doesn't exist
if not os.path.exists(DATA_FILE):
    with open(DATA_FILE, 'w', encoding='utf-8') as f:
        f.write('[]')

class CustomHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/api/papers':
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            with open(DATA_FILE, 'rb') as f:
                self.wfile.write(f.read())
            return
        
        # Rewrite root to index.html
        if self.path == '/':
            self.path = '/index.html'
            
        return http.server.SimpleHTTPRequestHandler.do_GET(self)

    def do_POST(self):
        if self.path == '/api/papers':
            if self.headers.get('X-Admin-Password') != ADMIN_PASSWORD:
                self.send_response(401)
                self.send_header('Content-type', 'text/plain')
                self.end_headers()
                self.wfile.write(b'Unauthorized')
                return

            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            with open(DATA_FILE, 'wb') as f:
                f.write(post_data)
                
            self.send_response(200)
            self.send_header('Content-type', 'text/plain')
            self.end_headers()
            self.wfile.write(b'Saved successfully')
            return

with socketserver.TCPServer(("", PORT), CustomHandler) as httpd:
    print(f"\nLocal server running at http://localhost:{PORT}")
    print(f"Database saved to: {os.path.abspath(DATA_FILE)}\n")
    print("Press Ctrl+C to stop.")
    httpd.serve_forever()
