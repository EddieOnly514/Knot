p="web/src/app/(app)/matches/page.tsx"
s=open(p).read()
old="""                      const pending = [...allIncomingRequests];
                      for (const r of pending) {
                        await handleRespond(r.id, "rejected");
                      }
                      setDecliningAll(false);"""
new="""                      try {
                        const n = await declineAllIncoming();
                        toast.success(`Declined ${n} request${n === 1 ? "" : "s"}`);
                        if (profile) await queryClient.invalidateQueries({ queryKey: ["matches", profile.id] });
                      } catch (err) {
                        toast.error(err instanceof Error ? err.message : "Failed to decline requests");
                      }
                      setDecliningAll(false);"""
assert old in s; s=s.replace(old,new).replace("  respondToRequest,\n","  respondToRequest,\n  declineAllIncoming,\n",1)
open(p,"w").write(s)
m="web/src/lib/services/matchService.ts"
open(m,"a").write('''
/** Decline every incoming request on the current user's rides in one round-trip. */
export async function declineAllIncoming() {
    const supabase = getSupabaseClientOrThrow();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");
    const { data: profile } = await supabase
        .from("profiles").select("id").eq("user_id", user.id).single();
    if (!profile) throw new Error("Profile not found");
    const { data: myRides } = await supabase
        .from("rides").select("id").eq("user_id", profile.id);
    const myRideIds = (myRides ?? []).map((r: { id: string }) => r.id);
    if (myRideIds.length === 0) return 0;
    const { data, error } = await supabase
        .from("ride_requests")
        .update({ status: "rejected" })
        .in("ride_id", myRideIds)
        .select("id");
    if (error) throw error;
    return data?.length ?? 0;
}
''')
