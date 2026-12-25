/* PhysicsLab browser-safe Supabase configuration. Never place a service-role key here. */
(function(w){'use strict';
const config=Object.freeze({url:'https://seqafrzlsvbzhswoemgi.supabase.co',anonKey:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNlcWFmcnpsc3Ziemhzd29lbWdpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc1ODQ1MDcsImV4cCI6MjEwMzE2MDUwN30.tUDIYAM0R4dZjjMdTv2vM87uPsRRZ_k9uMk1SsgMVxk'});
let client=null;
function getClient(){if(client)return client;if(!w.supabase||!w.supabase.createClient)throw Error('The secure account service did not load. Refresh and try again.');client=w.supabase.createClient(config.url,config.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});w.PLAB_SB=client;return client}
w.PLAB_SUPABASE_CONFIG=config;w.getSupabase=getClient;
})(window);
