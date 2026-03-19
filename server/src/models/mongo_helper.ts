import { get_config } from "../utils";
import * as mongodb from "mongodb";

const config = get_config();
const mongoConfig = config.mongo as {
  host: string;
  port: number;
  db_name: string;
};
const MONGO_URL = `mongodb://${mongoConfig.host}:${mongoConfig.port}`;
const DB_NAME = mongoConfig.db_name;
const mongoClient = new mongodb.MongoClient(MONGO_URL);

export const db = mongoClient.db(DB_NAME);
