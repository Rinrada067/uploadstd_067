The command `npx prisma migrate dev` needs to be run inside the Docker container to connect to the database. Please run the following command in your terminal to execute the migration:

`docker-compose exec next-app npx prisma migrate dev --name init`

cmd for seeding 

docker-compose exec next-app npx tsx prisma/seed.ts 


This will run the migration within the `next-app` service, allowing it to connect to the database service named `db`.

