from flask import Flask, redirect, request, render_template, Response
app = Flask(__name__)
import sqlite3
from Location import Location
from Database import Database
import json

DATABASE = "data/database.db"

<<<<<<< HEAD
database = Database(DATABASE)
database.CreateTables()
# Route to accept bulk location uploads
@app.route("/locations", methods=['POST'])
=======
@app.route("/", methods=['GET', 'POST'])
def myRedirect():
    return redirect("/static/spacesList.html")

#Route to accept bulk location uploads
@app.route("/locations", methods=['GET','POST'])
>>>>>>> 2653100 (tweaked things to serve the page as static rather than template)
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
            return data

    elif request.method == 'POST':
    # Flask parses the JSON for us, returning HTTP 400 if invalid or empty
        locations_dict_list = request.json

        errorLog = []
        locations_obj_list = []

        # For each location in the given list, create a new Location object and append to list
        for location_dict in locations_dict_list:
            try:
                location_obj = None
                location_obj = Location(location_dict["Name"])
                location_obj.address = location_dict["Address"]
                location_obj.photos = [location_dict["Main_Photo"]] + location_dict["Additional_Photos"].split(",")
                location_obj.description = location_dict["Description"]
                location_obj.website = location_dict["Website"]
                location_obj.email = location_dict["Email"]
                location_obj.phone_number = location_dict["Phone_Number"]
                location_obj.opening_hours = location_dict["Opening_Hours"]
                location_obj.checkin_instructions = location_dict["Checkin_Instructions"]

                locations_obj_list.append(location_obj)

            except KeyError as e:

                # If a key is missing we need to notify the user their data is invalid
                if location_obj == None:

                    # Creates log if the location was provided without a name
                    errorLog.append({"Unknown location":str(e)})
                else:

                    # Creates log if the location was provided without any other key
                    errorLog.append({location_obj.name:str(e)})

        # If we have accumulated errors, return the error log as JSON. Else just return HTTP 200
        if len(errorLog) > 0:
            return Response(response=json.dumps(errorLog), status=500, mimetype='application/json')
        else:
            database.AddLocations(locations_obj_list)
            return Response(status=200)

# Just for testing.
@app.route("/locations/<location>", methods=["GET"])
def RetrieveLocation(location):

    # Demo only!!
    return str(database.RetrieveLocation(location))

if __name__ == "__main__":
    app.run(debug=True)
