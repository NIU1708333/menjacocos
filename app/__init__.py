from flask import Flask


def create_app(config=None):
    app = Flask(__name__)
    app.config.from_mapping(
        DATABASE="instance/menjacocos.db",
    )
    if config:
        app.config.update(config)

    from . import db

    db.init_app(app)

    from .rutes import bp

    app.register_blueprint(bp)
    return app
