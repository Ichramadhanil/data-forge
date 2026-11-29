const changedInputs={
 c05:`INSERT INTO sales VALUES (90,'Dock','Accessories',4,225,'paid'),(91,'Kit','Accessories',2,350,'pending');`,
 c06:`INSERT INTO orders VALUES (90,'partner',100,NULL,'paid'),(91,'partner',110,10,'paid'),(92,'app',99,NULL,'cancelled');`,
 c07:`INSERT INTO customers VALUES (90,'Nia','West'),(91,'Ori','East');
      INSERT INTO orders VALUES (190,90,'paid'),(191,90,'paid'),(192,91,'cancelled');
      INSERT INTO items VALUES (90,190,'Kit',1,22),(91,190,'Pack',1,44),(92,192,'Case',4,50);`,
 c08:`INSERT INTO transactions VALUES (90,7,'2026-01-01',310,'paid'),(91,7,'2026-02-28',205,'paid'),(92,7,'2026-03-01',500,'paid');`,
 c09:`INSERT INTO sales VALUES (90,'I','2026-01-10',12),(91,'I','2026-03-10',42),(92,'I','2026-03-14',91),(93,'J','2026-03-07',30);`,
 c10:`INSERT INTO orders VALUES (90,'O7',1,70,'paid'),(91,'O7',1,75,'paid'),(92,'O8',99,9,'paid'),(93,'O9',NULL,9,'paid');`,
};
export const sqlTransfer = exerciseId => exerciseId==='c10-l4'
 ? `INSERT INTO order_history VALUES (7,42,'2026-06-18 10:00:00',35),(8,42,'2026-07-01 00:00:00',55),(9,88,'2026-06-18 10:00:00',70);`
 : changedInputs[exerciseId.split('-')[0]]??'';
