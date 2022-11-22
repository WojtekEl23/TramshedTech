from flask import Flask, redirect, request, render_template, Response
app = Flask(__name__)
import sqlite3

DATABASE = "data/database.db"

@app.route("/", methods=['GET', 'POST'])
def myRedirect():
    return redirect("/Locations")
    
#Route to accept bulk location uploads
@app.route("/locations", methods=['GET','POST'])
def MultipleLocationUpload():
    if request.method == 'GET':
        try:
            conn = sqlite3.connect(DATABASE)
            cur = conn.cursor()
            cur.execute("SELECT * FROM Spaces")
            data = cur.fetchall()

        except:
            print("An error has occured", data)
        finally:
            conn.close()
            return render_template("spacesList.html", data = data)

    elif request.method == 'POST':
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
