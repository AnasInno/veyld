import os,sys,time,json,threading,signal
from pathlib import Path
from http.server import BaseHTTPRequestHandler,HTTPServer
os.chdir(Path(__file__).resolve().parents[1])
sys.path.insert(0,os.getcwd())
from engine.simulation import Simulation,get_latest_checkpoint
from persistence.db import get_connection
get_connection()
checkpoint=get_latest_checkpoint()
sim=Simulation.from_checkpoint(checkpoint) if checkpoint else Simulation()
start=time.monotonic()
nodes=sim.substrate.nodes
graph=json.dumps([[i,j] for i,n in nodes.items() for j in n.neighbors if i<j]).encode()
class View(BaseHTTPRequestHandler):
 def log_message(self,*args): pass
 def do_GET(self):
  path=self.path.split('?')[0]
  if path=='/': body=Path('live/index.html').read_bytes()
  elif path=='/state': body=state
  elif path=='/graph': body=graph
  else: self.send_error(404);return
  self.send_response(200)
  self.send_header('Content-Type','text/html; charset=utf-8' if path=='/' else 'application/json')
  self.send_header('Cache-Control','no-store')
  self.send_header('Content-Length',str(len(body)))
  self.end_headers()
  self.wfile.write(body)
def publish():
 global state
 state=json.dumps(dict(t=sim.tick,u=int(time.monotonic()-start),b=sim.logger.total_births,d=sim.logger.total_deaths,e=[round(nodes[i].energy) for i in range(len(nodes))],a=[[a.id,a.state.node_id,a.generation,round(a.state.energy)] for a in sim.alive_agents()])).encode()
publish()
server=HTTPServer(('127.0.0.1',8765),View)
threading.Thread(target=server.serve_forever,daemon=True).start()
update=sim.substrate.update
def paced():
 time.sleep(.05)
 if sim.tick%5==0: publish()
 update()
sim.substrate.update=paced
signal.signal(signal.SIGTERM,signal.default_int_handler)
sim.run()
