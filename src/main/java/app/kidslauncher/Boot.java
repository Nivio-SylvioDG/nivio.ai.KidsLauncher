package app.kidslauncher;

import android.content.*;

public final class Boot extends BroadcastReceiver {
    @Override public void onReceive(Context c,Intent intent) {
        if(Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())&&new Kiosk(c).owner()){
            c.startActivity(new Intent(c,Home.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        }
    }
}
