from flask import Flask, redirect, request, render_template, Response
app = Flask(__name__)
import sqlite3

DATABASE = "data/database.db"

#Route to accept bulk location uploads
@app.route("/locations", methods=['POST'])
def MultipleLocationUpload():
    
    location_json = request.json

    """For James to add... Return a more sensible response. Maybe could list locations
    # added successfully and those that weren't. (naming conflicts, etc)"""
    return "Success"

#Route to accept single location uploads
@app.route("/locations/<location>", methods=['POST'])
def SingleLocationUpload(location):
    
    location_json = request.json

    return "Success"

if __name__ == "__main__":
    app.run(debug=True)