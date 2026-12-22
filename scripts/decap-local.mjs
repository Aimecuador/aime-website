// La demostración de PROPUESTA-DECAP usa el puerto 8081 en este mismo equipo.
process.env.PORT = '8082'
await import('decap-server')
