package com.fateai.mindmapmate;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(StepsPlugin.class);
        registerPlugin(PlacePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
