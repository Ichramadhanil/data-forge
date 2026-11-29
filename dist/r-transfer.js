const variants={
 'c17-l1':[
  'harga <- c(15,3,7)\njumlah <- c(2,0,3)',
  'stopifnot(identical(as.numeric(pendapatan), c(30,0,21)), total==51)',
 ],
 'c18-l1':[
  'orders <- data.frame(id=5:8, qty=c(NA,4,-1,1), price=c(10,3,5,9))',
  'stopifnot(identical(as.numeric(clean$id),c(6,8)), identical(as.numeric(clean$revenue),c(12,9)))',
 ],
 'c18-l2':[
  'sales <- data.frame(city=c("D","A","D","A"), revenue=c(11,1,6,4))',
  'stopifnot(identical(as.character(totals$city),c("A","D")), identical(as.numeric(totals$revenue),c(5,17)))',
 ],
 'c18-l3':[
  'orders <- data.frame(order_id=1:4,customer_id=c(3,4,8,NA),revenue=c(2,4,6,8))\ncustomers <- data.frame(customer_id=c(3,4),segment=c(NA,"new"))',
  'stopifnot(nrow(joined)==4, missing_customers==2, missing_segments==1)',
 ],
 'c19-l1':[
  'x <- c(4,7,9,12,14,18)',
  'm0 <- qt(0.975,length(x)-1)*sd(x)/sqrt(length(x))\nstopifnot(isTRUE(all.equal(as.numeric(ci),c(mean(x)-m0,mean(x)+m0))))',
 ],
 'c19-l2':[
  'df <- data.frame(x=0:4,y=c(4,6,8,10,12))',
  'stopifnot(inherits(fit,"lm"), isTRUE(all.equal(as.numeric(pred),c(14,16))))',
 ],
 'c19-exam':[
  'train <- data.frame(x=0:6,y=c(8,11,12,16,17,19,23))\ntest <- data.frame(x=c(2,4,5,6),y=c(12,17,33,22))',
  'ref <- predict(lm(y~x,train),newdata=test,interval="prediction",level=0.95)\nstopifnot(inherits(fit,"lm"),nobs(fit)==7,isTRUE(all.equal(unname(pred),unname(ref))),isTRUE(all.equal(test_mae,mean(abs(test$y-ref[,"fit"])))),isTRUE(all.equal(baseline_mae,mean(abs(test$y-mean(train$y))))),isTRUE(all.equal(coverage,mean(test$y>=ref[,"lwr"] & test$y<=ref[,"upr"]))),coverage<1)',
 ],
};
export const rTransfer = exerciseId=>variants[exerciseId]??null;
