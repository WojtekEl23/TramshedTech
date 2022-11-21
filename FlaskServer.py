from flask import Flask, redirect, request, render_template, Response
app = Flask(__name__)

#Route to accept bulk location uploads
@app.route("/locations", methods=['POST'])
def MultipleLocationUpload():
    pass

#Route to accept single location uploads
@app.route("/locations/<location>", methods=['POST'])
def SingleLocationUpload():
    pass


if __name__ == "__main__":
    app.run(debug=True)
