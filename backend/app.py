from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from datetime import datetime
from models import init_db, User, Service, Appointment
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__, static_folder='../templates', static_url_path='/')
CORS(app, supports_credentials=True)

# inicializa banco (sqlite para desenvolvimento)
app.config['SECRET_KEY'] = 'dev-secret'
db = init_db()

# Endpoint públicos
@app.route('/api/services', methods=['GET'])
def get_services():
    services = Service.query.all()
    return jsonify([{'id': s.id, 'name': s.name, 'description': s.description, 'price': s.price} for s in services]), 200

# Autenticação simplificada (produto mínimo)
@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.get_json()
    if not data: return jsonify({'message':'Dados inválidos'}), 400
    if User.query.filter_by(email=data.get('email')).first():
        return jsonify({'message':'Email já cadastrado'}), 409
    u = User(name=data.get('name'), email=data.get('email'),
             phone=data.get('phone'), password_hash=generate_password_hash(data.get('password')))
    db.session.add(u); db.session.commit()
    return jsonify({'message':'Criado'}), 201

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    u = User.query.filter_by(email=data.get('email')).first()
    if not u or not check_password_hash(u.password_hash, data.get('password')):
        return jsonify({'message':'Email ou senha inválidos'}), 401
    # NOTE: Aqui você implementaria sessão JWT / Flask-Login. Para dev, retornamos OK e cookie/sessão fictícia.
    return jsonify({'message':'Logado'}), 200

# Agendamentos (exemplo)
@app.route('/api/appointments', methods=['GET'])
def get_appointments():
    # Para demo, retornamos estático ou todos
    appts = Appointment.query.limit(20).all()
    out = []
    for a in appts:
        out.append({
            'id': a.id,
            'service_name': a.service.name,
            'professional_name': a.professional_name,
            'datetime': a.datetime.isoformat(),
            'status': a.status
        })
    return jsonify(out), 200

@app.route('/api/appointments/<int:appt_id>/cancel', methods=['POST'])
def cancel_appointment(appt_id):
    appt = Appointment.query.get(appt_id)
    if not appt: return jsonify({'message':'Agendamento não encontrado'}), 404
    appt.status = 'Cancelado'
    db.session.commit()
    return jsonify({'message':'Cancelado'}), 200

# Servir HTML estático (se quiser)
@app.route('/')
def index():
    return send_from_directory('../templates', 'index.html')

# opcional: servir outros arquivos estáticos (css/js)
@app.route('/src/<path:path>')
def send_src(path):
    return send_from_directory('../src', path)

@app.route('/public/<path:path>')
def send_public(path):
    return send_from_directory('../public', path)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
