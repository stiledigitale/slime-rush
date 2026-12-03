package net.stiledigitale.jellyslimerush;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.games.AuthenticationResult;
import com.google.android.gms.games.GamesSignInClient;
import com.google.android.gms.games.PlayGames;
import com.google.android.gms.games.PlayGamesSdk;
import com.google.android.gms.tasks.Task;

/** Google Play Games (v2): accesso, classifiche e obiettivi per Jelly Slime Rush. */
@CapacitorPlugin(name = "PlayGames")
public class PlayGamesPlugin extends Plugin {
    private static final int RC_UI = 9004;
    private boolean ready = false;

    @Override
    public void load() {
        String id = getContext().getString(R.string.game_services_project_id);
        if (id != null && !id.trim().isEmpty()) {
            PlayGamesSdk.initialize(getContext());
            ready = true;
        }
    }

    private void resolveOk(PluginCall call, boolean ok, String name) {
        JSObject r = new JSObject();
        r.put("ok", ok);
        r.put("name", name == null ? "" : name);
        call.resolve(r);
    }

    @PluginMethod
    public void signIn(PluginCall call) {
        if (!ready || getActivity() == null) { resolveOk(call, false, ""); return; }
        boolean interactive = Boolean.TRUE.equals(call.getBoolean("interactive", false));
        GamesSignInClient c = PlayGames.getGamesSignInClient(getActivity());
        Task<AuthenticationResult> t = interactive ? c.signIn() : c.isAuthenticated();
        t.addOnCompleteListener(task -> {
            boolean ok = task.isSuccessful() && task.getResult() != null && task.getResult().isAuthenticated();
            if (!ok) { resolveOk(call, false, ""); return; }
            PlayGames.getPlayersClient(getActivity()).getCurrentPlayer().addOnCompleteListener(p ->
                resolveOk(call, true, p.isSuccessful() && p.getResult() != null ? p.getResult().getDisplayName() : ""));
        });
    }

    @PluginMethod
    public void submitScore(PluginCall call) {
        String id = call.getString("leaderboardId", "");
        Long score = call.getLong("score");
        if (!ready || id.isEmpty() || score == null || getActivity() == null) { call.resolve(); return; }
        PlayGames.getLeaderboardsClient(getActivity()).submitScore(id, score);
        call.resolve();
    }

    @PluginMethod
    public void unlock(PluginCall call) {
        String id = call.getString("achievementId", "");
        if (!ready || id.isEmpty() || getActivity() == null) { call.resolve(); return; }
        PlayGames.getAchievementsClient(getActivity()).unlock(id);
        call.resolve();
    }

    @PluginMethod
    public void showLeaderboard(PluginCall call) {
        if (!ready || getActivity() == null) { call.resolve(); return; }
        String id = call.getString("leaderboardId", "");
        (id.isEmpty() ? PlayGames.getLeaderboardsClient(getActivity()).getAllLeaderboardsIntent()
                      : PlayGames.getLeaderboardsClient(getActivity()).getLeaderboardIntent(id))
            .addOnSuccessListener(intent -> getActivity().startActivityForResult(intent, RC_UI));
        call.resolve();
    }

    @PluginMethod
    public void showAchievements(PluginCall call) {
        if (!ready || getActivity() == null) { call.resolve(); return; }
        PlayGames.getAchievementsClient(getActivity()).getAchievementsIntent()
            .addOnSuccessListener(intent -> getActivity().startActivityForResult(intent, RC_UI));
        call.resolve();
    }
}
