from flask_sqlalchemy import SQLAlchemy
from flask import Flask
from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, Float, Text

db = SQLAlchemy()

def init_db():
    app = Flask(__name__)
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///andre_barbershop.db'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    db.init_app(app)
    with app.app_context():
        db.create_all()
        # Seed inicial se vazio
        if Service.query.count() == 0:
            s1 = Service(name='Corte Masculino', description='Corte clássico', price=25.0)
            s2 = Service(name='Barba', description='Aparar e modelar barba', price=15.0)
            db.session.add_all([s1,s2])
            db.session.commit()
    return db

class User(db.Model):
    id = Column(Integer, primary_key=True)
    name = Column(String(120))
    email = Column(String(120), unique=True, nullable=False)
    phone = Column(String(30))
    password_hash = Column(String(256))

class Service(db.Model):
    id = Column(Integer, primary_key=True)
    name = Column(String(120), nullable=False)
    description = Column(Text)
    price = Column(Float)

class Appointment(db.Model):
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer)
    service_id = Column(Integer)
    professional_name = Column(String(120))
    datetime = Column(DateTime, default=datetime.utcnow)
    status = Column(String(30), default='Agendado')

    @property
    def service(self):
        return Service.query.get(self.service_id)
