"""
This module contains the classes used for database interaction
"""

import sqlite3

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

class User():

    def __init__(self, username, password):
         self.username = username
         self.password = password
         self.authenticated = False


    def retrieveUsers():
        con = sql.connect("database.db")
        cur = con.cursor()
        cur.execute("SELECT username, password FROM users")
        users = cur.fetchall()
        con.close()
        return users

class Database:
    """
    Exposes methods for standard database CRUD ops
    """

    # Define private members
    __path = None
    __connection = None
    __cursor = None

    def __init__(self, path: str):
        self.__path = path
        self.__connection = sqlite3.connect(path, check_same_thread=False)
        self.__cursor = self.__connection.cursor()

    def create_tables(self):
        """
        Creates the database and tables at the specified path,
        or simply validate it if it already exists.

        :return: Nothing
        """

        schema = """CREATE TABLE IF NOT EXISTS LOCATIONS
        (NAME TEXT PRIMARY KEY, ADDRESS TEXT, DESCRIPTION TEXT,
        WEBSITE TEXT, EMAIL TEXT, PHONE TEXT, OPENINGHOURS TEXT,
        INSTRUCTIONS TEXT);"""

        self.__cursor.execute(schema)

        schema = """CREATE TABLE IF NOT EXISTS PHOTOS (NAME TEXT, URL TEXT,
        FOREIGN KEY(NAME) REFERENCES LOCATIONS(NAME));"""

        self.__cursor.execute(schema)
        schema = """CREATE TABLE IF NOT EXISTS ADMIN
        (USERNAME TEXT PRIMARY KEY, PASSWORD TEXT)"""
        self.__cursor.execute(schema)
        self.__connection.commit()

    def create_location(self, location: Location):
        """
        Accepts a Location object and adds to the SQL database.

        :return: Nothing
        """

        command = """REPLACE INTO LOCATIONS(NAME, ADDRESS, DESCRIPTION,
            WEBSITE, EMAIL, PHONE, OPENINGHOURS, INSTRUCTIONS)
            VALUES (?,?,?,?,?,?,?,?)"""

        try:
            self.__cursor.execute(command, (location.name, location.address,
            location.description, location.website, location.email,
            location.phone_number, location.opening_hours,
            location.checkin_instructions))

            for url in location.photos:
                command = "INSERT INTO PHOTOS(NAME, URL) VALUES (?,?);"
                self.__cursor.execute(command, (location.name, url))

            self.__connection.commit()

        except self.__connection.Error:
            self.__connection.rollback()
            raise

    def create_locations(self, locations: list):
        """
        Accepts a list of Location objects and adds to the SQL database.

        :return: Nothing
        """

        for location in locations:
            self.create_location(location)

    def try_read_location(self, name: str) -> tuple[bool, Location]:
        """
        Queries the SQL database to find location by name,
        returning a Location object if found.

        :return: Location object
        """

        command = "SELECT * FROM LOCATIONS WHERE NAME=?;"
        self.__cursor.execute(command, [name])
        data = self.__cursor.fetchone()

        if data is None:
            return (False, None)

        try:
            location = Location(data[0])
            location.address = data[1]
            location.description = data[2]
            location.website = data[3]
            location.email = data[4]
            location.phone_number = data[5]
            location.opening_hours = data[6]
            location.checkin_instructions = data[7]

        except IndexError:

            # If a value is missing in the DB, return nothing
            return (False, None)

        command = "SELECT URL FROM PHOTOS WHERE NAME=?;"
        self.__cursor.execute(command, [name])
        data = self.__cursor.fetchall()
        location.photos = [url[0] for url in data]
        return (True, location)

    def try_Locations_Search(self, searchQuery):
        command = "SELECT * FROM LOCATIONS WHERE NAME LIKE ?;"
        #while the search no longer uses this, it's necessary for the geocoding stuff I'm doing
        try:
            self.__cursor.execute(command,['%'+searchQuery+'%'])
            data = self.__cursor.fetchall()
        except:
            return 'An error has occured.'
        finally:
            return data


    def update_location(self, location: Location):
        #functional via manual input
        command = f"UPDATE LOCATIONS SET NAME = \"{location.name}\", ADDRESS = \"{location.address}\", DESCRIPTION = \"{location.description}\", WEBSITE = \"{location.website}\", EMAIL = \"{location.email}\", PHONE = \"{location.phone_number}\", OPENINGHOURS = \"{location.opening_hours}\", INSTRUCTIONS = \"{location.checkin_instructions}\" WHERE NAME=\"{location.name}\";"
        self.__cursor.execute(command)
        self.__connection.commit()

    def try_read_user(self, username, password):
        command = f"SELECT * FROM ADMIN WHERE USERNAME=\"{username}\" AND PASSWORD=\"{password}\";"
        self.__cursor.execute(command)
        data = self.__cursor.fetchone()

        if data == None:
            return False

        return True



    def delete_location(self, location: Location):
        """
        Deletes a location by name
        """

        try:
            command = "DELETE FROM LOCATIONS WHERE NAME=?;"
            self.__cursor.execute(command, [location.name])

            command = "DELETE FROM PHOTOS WHERE NAME=?;"
            self.__cursor.execute(command, [location.name])

            self.__connection.commit()

        except self.__connection.Error:
            self.__connection.rollback()
            raise

    def close(self):
        """
        Closes the SQLite database connection
        """

        self.__connection.close()
