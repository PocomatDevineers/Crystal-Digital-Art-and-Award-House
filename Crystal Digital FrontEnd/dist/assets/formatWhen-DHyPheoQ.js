function r(t){const e=new Date(t);return!t||Number.isNaN(e.getTime())?"—":e.toLocaleString("en-GB",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})}export{r as f};
