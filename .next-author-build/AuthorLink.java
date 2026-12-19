package com.etherealnymph;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.Toast;

public final class AuthorLink implements View.OnClickListener {
    public static void addTo(LinearLayout layout) {
        Button button = new Button(layout.getContext(), null, android.R.attr.borderlessButtonStyle);
        button.setAllCaps(false);
        button.setText("作者 · Etherealnymph ↗");
        button.setContentDescription("作者 Etherealnymph，在浏览器中打开作者主页");
        button.setOnClickListener(new AuthorLink());
        layout.addView(button, LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
    }

    @Override public void onClick(View view) {
        Context context = view.getContext();
        try {
            context.startActivity(new Intent(Intent.ACTION_VIEW,
                Uri.parse("https://etherealnymph.github.io/web-projects/index.html")));
        } catch (ActivityNotFoundException | SecurityException ex) {
            Toast.makeText(context, "无法打开作者主页，请检查浏览器设置", Toast.LENGTH_SHORT).show();
        }
    }
}
