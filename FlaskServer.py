from flask import Flask, redirect, request, render_template, Response, url_for
app = Flask(__name__)
import sqlite3
from Location import Location
import json
import os

DATABASE = "data/database.db"


@app.route("/")
def Show_Home():
    return render_template("home.html")

@app.route("/locations/<location>")
def ReturnLocation(location):
    location = database.GetLocation(location)
    return render_template("Locations.html", name = location.name)

@app.route("/Details")
def Show_Details():
    return render_template("Locations.html")
# Route to accept bulk location uploads
@app.route("/locations", methods=['POST'])
def MultipleLocationUpload():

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
            location_obj.main_photo = location_dict["Main_Photo"]
            location_obj.additional_photo = location_dict["Main_Photo"].split(",")
            location_obj.description = location_dict["Description"]
            location_obj.webite = location_dict["Website"]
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
        return Response(status=200)

# Route to accept single location uploads
@app.route("/locations/<location>", methods=['POST'])
def SingleLocationUpload(location):

    location = request.json

    return "Success"

#test data
@app.route("/testing", methods=["GET"])
def testing():
    location = Location("Cardiff")
    location.address = "Colum Hall, Colum Road"
    location.photos = ["https://th.bing.com/th/id/OIP.krXgDcts2hh2AT61oGCDrgHaE8?pid=ImgDet&rs=1", "https://th.bing.com/th/id/OIP.yq2bJZuTLQft8VH64qWKugHaE9?pid=ImgDet&rs=1", "https://live.staticflickr.com/2064/2269286507_57e8277025.jpg"]
    location.description = "Nice and tidy area to work in"
    location.website = "https://cardiff.ac.uk"
    location.email = "colum@cardiff.ac.uk"
    location.phone = "07770000000"
    location.opening_hours = "9:00 - 17:00"
    location.checkin_instructions = "Email Bob"

    return render_template("Locations.html", location = location)


if __name__ == "__main__":
    app.run(debug=True)
