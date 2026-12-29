package app.kidslauncher;

import android.content.SharedPreferences;
import android.security.keystore.*;
import android.util.Base64;
import java.security.*;
import javax.crypto.*;

final class Pin {
    private static final String ALIAS="parent-pin";
    private final SharedPreferences prefs;
    Pin(SharedPreferences prefs){this.prefs=prefs;}
    boolean configured(){return prefs.contains("proof");}
    long waitMs(){return Math.max(0,prefs.getLong("until",0)-System.currentTimeMillis());}

    private byte[] proof(String input,boolean create) throws GeneralSecurityException,java.io.IOException {
        KeyStore ks=KeyStore.getInstance("AndroidKeyStore");
        ks.load(null);
        if(create&&!ks.containsAlias(ALIAS)){
            KeyGenerator gen=KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_HMAC_SHA256,"AndroidKeyStore");
            gen.init(new KeyGenParameterSpec.Builder(ALIAS,KeyProperties.PURPOSE_SIGN).build());
            gen.generateKey();
        }
        Mac mac=Mac.getInstance("HmacSHA256");
        mac.init(ks.getKey(ALIAS,null));
        return mac.doFinal(input.getBytes(java.nio.charset.StandardCharsets.US_ASCII));
    }
    boolean set(String input) throws GeneralSecurityException,java.io.IOException {
        if(!Rules.validPin(input))return false;
        String digest=Base64.encodeToString(proof(input,true),Base64.NO_WRAP);
        return prefs.edit().putString("proof",digest).remove("fails").remove("until").commit();
    }
    boolean check(String input) throws GeneralSecurityException,java.io.IOException {
        if(!configured()||!Rules.validPin(input)||waitMs()>0)return false;
        boolean valid=MessageDigest.isEqual(proof(input,false),Base64.decode(prefs.getString("proof",""),Base64.NO_WRAP));
        int fails=valid?0:Math.min(12,prefs.getInt("fails",0)+1);
        boolean saved=prefs.edit().putInt("fails",fails).putLong("until",System.currentTimeMillis()+Rules.cooldown(fails)).commit();
        return saved&&valid;
    }
}
