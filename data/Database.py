import sqlite3
import Location

class Location:
    """
    Defines a class that encapsulates a location
    """

    def __init__(self, name: str):
        self.name = name
        self.address = None
        self.photos = None
        self.description = None
        self.website = None
        self.email = None
        self.phone_number = None
        self.opening_hours = None
        self.checkin_instructions = None

class Database:
    def __init__(self, path: str):
        self.path = path
        self.connection = sqlite3.connect(path, check_same_thread=False)
        self.cursor = self.connection.cursor()

    def CreateTables(self):
        """
        Creates the table in the database, or simply validate it if it already
        exists.

        :return: Nothing
        """

        schema = "CREATE TABLE IF NOT EXISTS LOCATIONS (NAME TEXT PRIMARY KEY, ADDRESS TEXT, PHOTOS TEXT, DESCRIPTION TEXT, WEBSITE TEXT, EMAIL TEXT, PHONE TEXT, OPENINGHOURS TEXT, INSTRUCTIONS TEXT);"
        self.cursor.execute(schema)

    def RetrieveAllLocations(self):
        command = "SELECT * FROM LOCATIONS;"
        self.cursor.execute(command)
        data = self.cursor.fetchall()
        return data

    def RetrieveLocation(self, name: str):
        """
        WIP, demo code only. Comments to follow.
        """

        command = f"SELECT * FROM LOCATIONS WHERE NAME=\"{name}\";"
        self.cursor.execute(command)
        data = self.cursor.fetchone()
        return data

    def AddLocation(self, location: Location):
        """
        Accepts a Location object and adds to the SQL database.

        :return: Nothing
        """

        # Will tidy this up so it's not so long
        # Currently NOT saving image URLs
        command = "INSERT INTO LOCATIONS(NAME, ADDRESS, DESCRIPTION, WEBSITE, EMAIL, PHONE, OPENINGHOURS, INSTRUCTIONS) VALUES (?,?,?,?,?,?,?,?)"
        self.cursor.execute(command, (location.name, location.address, location.description, location.website, location.email, location.phone_number, location.opening_hours, location.checkin_instructions))
        self.connection.commit()

    def AddLocations(self, locations: list):
        """
        Accepts a list of Location objects and adds to the SQL database.

        :return: Nothing
        """

        for location in locations:
            self.AddLocation(location)
