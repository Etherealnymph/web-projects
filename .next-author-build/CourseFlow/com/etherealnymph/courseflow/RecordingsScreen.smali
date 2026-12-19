.class public final Lcom/etherealnymph/courseflow/RecordingsScreen;
.super Landroid/widget/FrameLayout;
.source "SourceFile"

# interfaces
.implements Lcom/etherealnymph/courseflow/MainActivity$Screen;


# static fields
.field public static final synthetic $r8$clinit:I


# instance fields
.field private final a:Lcom/etherealnymph/courseflow/MainActivity;

.field private final content:Landroid/widget/LinearLayout;

.field private final p:Lcom/etherealnymph/courseflow/Palette;

.field private player:Landroid/media/MediaPlayer;

.field private playingButton:Landroid/widget/TextView;

.field private playingId:Ljava/lang/String;


# direct methods
.method public static synthetic $r8$lambda$-UhJH4ct5rWidEcnPiPILKztRMk(Lcom/etherealnymph/courseflow/RecordingsScreen;Lcom/etherealnymph/courseflow/Store$Recording;Landroid/widget/TextView;)V
    .registers 3

    .line 143
    invoke-direct {p0, p1, p2}, Lcom/etherealnymph/courseflow/RecordingsScreen;->toggle(Lcom/etherealnymph/courseflow/Store$Recording;Landroid/widget/TextView;)V

    return-void
.end method

.method public static $r8$lambda$BDZSSyDxcbF-rW3ie6f4eQeSbJQ(Lcom/etherealnymph/courseflow/RecordingsScreen;Lcom/etherealnymph/courseflow/Store$Recording;)V
    .registers 10

    .line 204
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 204
    iget-object v1, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v2, "\u5220\u9664\u8fd9\u6761\u5f55\u97f3\uff1f"

    iget-object v3, p1, Lcom/etherealnymph/courseflow/Store$Recording;->name:Ljava/lang/String;

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v4, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v3, " \u4f1a\u4ece\u624b\u673a\u5b58\u50a8\u548c\u5e94\u7528\u5217\u8868\u4e2d\u79fb\u9664\u3002"

    invoke-virtual {v4, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    const-string v4, "\u5220\u9664"

    const/4 v5, 0x1

    new-instance v6, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda8;

    const/4 v7, 0x3

    invoke-direct {v6, p0, p1, v7}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda8;-><init>(Landroid/view/KeyEvent$Callback;Ljava/lang/Object;I)V

    invoke-static/range {v0 .. v6}, Lcom/etherealnymph/courseflow/Sheet;->confirm(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    return-void
.end method

.method public static synthetic $r8$lambda$DYZKleRQ755i52HQ3kNh8WeWZig(Lcom/etherealnymph/courseflow/RecordingsScreen;)V
    .registers 4

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 79
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v0

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->monthDay(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v0

    new-instance v1, Ljava/lang/StringBuilder;

    const-string v2, "\u5f55\u97f3 \u00b7 "

    invoke-direct {v1, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    new-instance v1, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;

    invoke-direct {v1, p0}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/MainActivity$Screen;)V

    .line 78
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {p0, v0, v1}, Lcom/etherealnymph/courseflow/Pickers;->openPublic(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticLambda4;)V

    return-void
.end method

.method public static synthetic $r8$lambda$EZuOiFyGmFsMoQ3rCmRqG5lVwwk(Lcom/etherealnymph/courseflow/RecordingsScreen;Lcom/etherealnymph/courseflow/Store$Recording;Landroid/widget/TextView;)V
    .registers 3

    .line 142
    invoke-direct {p0, p1, p2}, Lcom/etherealnymph/courseflow/RecordingsScreen;->toggle(Lcom/etherealnymph/courseflow/Store$Recording;Landroid/widget/TextView;)V

    return-void
.end method

.method public static synthetic $r8$lambda$NRae7FM1bnI0pCbm-yj--US7j2Y(Lcom/etherealnymph/courseflow/RecordingsScreen;Landroid/widget/TextView;)V
    .registers 2

    .line 167
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RecordingsScreen;->stopPlayback()V

    const-string p0, "\u25b6"

    .line 168
    invoke-virtual {p1, p0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    return-void
.end method

.method public static $r8$lambda$_McypA9N_e-_FIQUoXh1QS59Yms(Lcom/etherealnymph/courseflow/RecordingsScreen;Lcom/etherealnymph/courseflow/Store$Recording;)V
    .registers 4

    .line 191
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 191
    iget-object v0, p1, Lcom/etherealnymph/courseflow/Store$Recording;->uri:Ljava/lang/String;

    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_b

    goto :goto_35

    .line 193
    :cond_b
    :try_start_b
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.SEND"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v1, "audio/mp4"

    .line 194
    invoke-virtual {v0, v1}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "android.intent.extra.STREAM"

    .line 195
    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Recording;->uri:Ljava/lang/String;

    invoke-static {p1}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object p1

    invoke-virtual {v0, v1, p1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Landroid/os/Parcelable;)Landroid/content/Intent;

    const/4 p1, 0x1

    .line 196
    invoke-virtual {v0, p1}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    const-string p1, "\u5206\u4eab\u5f55\u97f3"

    .line 197
    invoke-static {v0, p1}, Landroid/content/Intent;->createChooser(Landroid/content/Intent;Ljava/lang/CharSequence;)Landroid/content/Intent;

    move-result-object p1

    invoke-virtual {p0, p1}, Landroid/content/Context;->startActivity(Landroid/content/Intent;)V
    :try_end_2f
    .catch Ljava/lang/Exception; {:try_start_b .. :try_end_2f} :catch_30

    goto :goto_35

    :catch_30
    const-string p1, "\u6ca1\u6709\u53ef\u7528\u7684\u5206\u4eab\u5e94\u7528"

    .line 199
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    :goto_35
    return-void
.end method

.method public static synthetic $r8$lambda$_TXpcDYNH4bxixBluDaoyWeaP8E(Lcom/etherealnymph/courseflow/RecordingsScreen;)V
    .registers 1

    .line 79
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RecordingsScreen;->rebuild()V

    return-void
.end method

.method public static synthetic $r8$lambda$vEU0i_zj28oJeHhOzx6tXBPjiuQ(Lcom/etherealnymph/courseflow/RecordingsScreen;Lcom/etherealnymph/courseflow/Store$Recording;)V
    .registers 6

    .line 206
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 206
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RecordingsScreen;->stopPlayback()V

    .line 208
    :try_start_5
    invoke-virtual {v0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v1

    iget-object v2, p1, Lcom/etherealnymph/courseflow/Store$Recording;->uri:Ljava/lang/String;

    invoke-static {v2}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v2

    const/4 v3, 0x0

    invoke-virtual {v1, v2, v3, v3}, Landroid/content/ContentResolver;->delete(Landroid/net/Uri;Ljava/lang/String;[Ljava/lang/String;)I
    :try_end_13
    .catch Ljava/lang/Exception; {:try_start_5 .. :try_end_13} :catch_13

    .line 211
    :catch_13
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v1

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->recordings:Ljava/util/ArrayList;

    invoke-virtual {v1, p1}, Ljava/util/ArrayList;->remove(Ljava/lang/Object;)Z

    .line 212
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object p1

    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 213
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RecordingsScreen;->rebuild()V

    return-void
.end method

.method public constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;)V
    .registers 7

    .line 32
    invoke-direct {p0, p1}, Landroid/widget/FrameLayout;-><init>(Landroid/content/Context;)V

    const-string v0, ""

    .line 28
    iput-object v0, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->playingId:Ljava/lang/String;

    .line 33
    iput-object p1, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 34
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/MainActivity;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    .line 35
    iget v0, v0, Lcom/etherealnymph/courseflow/Palette;->bg:I

    invoke-virtual {p0, v0}, Landroid/view/View;->setBackgroundColor(I)V

    .line 36
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->content:Landroid/widget/LinearLayout;

    const/high16 v1, 0x41800000    # 16.0f

    .line 37
    invoke-static {p1, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    const/high16 v3, 0x41600000    # 14.0f

    invoke-static {p1, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-static {p1, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    const/high16 v4, 0x41a00000    # 20.0f

    invoke-static {p1, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-virtual {v0, v2, v3, v1, v4}, Landroid/view/View;->setPadding(IIII)V

    .line 38
    new-instance v1, Landroid/widget/ScrollView;

    invoke-direct {v1, p1}, Landroid/widget/ScrollView;-><init>(Landroid/content/Context;)V

    const/4 p1, 0x0

    .line 39
    invoke-virtual {v1, p1}, Landroid/view/View;->setVerticalScrollBarEnabled(Z)V

    .line 40
    invoke-virtual {v1, p1}, Landroid/view/ViewGroup;->setClipToPadding(Z)V

    .line 41
    new-instance p1, Landroid/widget/FrameLayout$LayoutParams;

    const/4 v2, -0x1

    const/4 v3, -0x2

    invoke-direct {p1, v2, v3}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v1, v0, p1}, Landroid/widget/ScrollView;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 43
    new-instance p1, Landroid/widget/FrameLayout$LayoutParams;

    invoke-direct {p1, v2, v2}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    invoke-virtual {p0, v1, p1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 45
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RecordingsScreen;->rebuild()V

    return-void
.end method

.method private rebuild()V
    .registers 20

    move-object/from16 v0, p0

    .line 63
    invoke-direct/range {p0 .. p0}, Lcom/etherealnymph/courseflow/RecordingsScreen;->stopPlayback()V

    .line 64
    iget-object v1, v0, Lcom/etherealnymph/courseflow/RecordingsScreen;->content:Landroid/widget/LinearLayout;

    invoke-virtual {v1}, Landroid/view/ViewGroup;->removeAllViews()V

    .line 65
    iget-object v2, v0, Lcom/etherealnymph/courseflow/RecordingsScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v3

    const/16 v4, 0x10

    .line 66
    invoke-virtual {v3, v4}, Landroid/widget/LinearLayout;->setGravity(I)V

    .line 67
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v4

    const-string v5, "\u5f55\u97f3"

    .line 68
    iget-object v6, v0, Lcom/etherealnymph/courseflow/RecordingsScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-static {v2, v5, v6}, Lcom/etherealnymph/courseflow/Ui;->eyebrow(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v5

    invoke-virtual {v4, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 69
    invoke-virtual {v2}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v5

    iget-object v5, v5, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v5, v5, Lcom/etherealnymph/courseflow/Store$Data;->recordingDir:Ljava/lang/String;

    if-eqz v5, :cond_34

    .line 70
    invoke-virtual {v5}, Ljava/lang/String;->isEmpty()Z

    move-result v7

    if-eqz v7, :cond_36

    :cond_34
    const-string v5, "Music/\u65f6\u5c7f"

    :cond_36
    const-string v7, "\u4fdd\u5b58\u5230\u624b\u673a \u00b7 "

    .line 71
    invoke-virtual {v7, v5}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    iget v7, v6, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const/high16 v8, 0x41300000    # 11.0f

    const/4 v9, 0x0

    invoke-static {v2, v5, v8, v7, v9}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v5

    const/high16 v7, 0x40400000    # 3.0f

    .line 72
    invoke-static {v2, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-virtual {v5, v9, v7, v9, v9}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 73
    invoke-virtual {v4, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 74
    new-instance v5, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v7, -0x2

    const/high16 v10, 0x3f800000    # 1.0f

    invoke-direct {v5, v9, v7, v10}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v3, v4, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const-string v4, "\u5f00\u59cb\u5f55\u97f3"

    .line 76
    invoke-static {v2, v4, v6}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v4

    const/high16 v5, 0x42b80000    # 92.0f

    .line 77
    invoke-static {v2, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-virtual {v4, v5}, Landroid/widget/TextView;->setMinWidth(I)V

    .line 78
    new-instance v5, Lcom/etherealnymph/courseflow/AlarmActivity$$ExternalSyntheticLambda0;

    const/4 v11, 0x1

    invoke-direct {v5, v11, v0}, Lcom/etherealnymph/courseflow/AlarmActivity$$ExternalSyntheticLambda0;-><init>(ILjava/lang/Object;)V

    invoke-virtual {v4, v5}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 80
    new-instance v5, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v5, v7, v7}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v3, v4, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 82
    invoke-virtual {v1, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 84
    new-instance v3, Ljava/util/ArrayList;

    invoke-virtual {v2}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v4

    iget-object v4, v4, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v4, v4, Lcom/etherealnymph/courseflow/Store$Data;->recordings:Ljava/util/ArrayList;

    invoke-direct {v3, v4}, Ljava/util/ArrayList;-><init>(Ljava/util/Collection;)V

    .line 85
    new-instance v4, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda2;

    invoke-direct {v4, v11}, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda2;-><init>(I)V

    invoke-static {v4}, Ljava/util/Comparator;->comparingLong(Ljava/util/function/ToLongFunction;)Ljava/util/Comparator;

    move-result-object v4

    invoke-interface {v4}, Ljava/util/Comparator;->reversed()Ljava/util/Comparator;

    move-result-object v4

    invoke-virtual {v3, v4}, Ljava/util/ArrayList;->sort(Ljava/util/Comparator;)V

    .line 86
    invoke-virtual {v3}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v4

    const/high16 v5, 0x40800000    # 4.0f

    const/high16 v12, 0x41200000    # 10.0f

    const/16 v13, 0x11

    if-eqz v4, :cond_f4

    .line 87
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v0

    .line 88
    invoke-virtual {v0, v13}, Landroid/widget/LinearLayout;->setGravity(I)V

    const/high16 v3, 0x42380000    # 46.0f

    .line 89
    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-virtual {v0, v9, v4, v9, v3}, Landroid/view/View;->setPadding(IIII)V

    const/16 v3, 0x20

    .line 90
    iget v4, v6, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const v7, 0x7f030013

    invoke-static {v2, v7, v3, v4}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v3

    invoke-virtual {v0, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const/high16 v3, 0x41700000    # 15.0f

    .line 91
    iget v4, v6, Lcom/etherealnymph/courseflow/Palette;->sub:I

    const-string v7, "\u8fd8\u6ca1\u6709\u5f55\u97f3"

    invoke-static {v2, v7, v3, v4, v11}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v3

    .line 92
    invoke-static {v2, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-virtual {v3, v9, v4, v9, v9}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 93
    invoke-virtual {v0, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string v3, "\u70b9\u53f3\u4e0a\u89d2\u5f00\u59cb\u5f55\u97f3\uff0c\u6587\u4ef6\u4f1a\u4fdd\u5b58\u5230\u624b\u673a"

    .line 94
    iget v4, v6, Lcom/etherealnymph/courseflow/Palette;->faint:I

    invoke-static {v2, v3, v8, v4, v9}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v3

    .line 95
    invoke-static {v2, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    invoke-virtual {v3, v9, v2, v9, v9}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 96
    invoke-virtual {v0, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 97
    invoke-virtual {v1, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    return-void

    .line 100
    :cond_f4
    invoke-virtual {v3}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v3

    :goto_f8
    invoke-interface {v3}, Ljava/util/Iterator;->hasNext()Z

    move-result v4

    if-eqz v4, :cond_25c

    invoke-interface {v3}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v4

    check-cast v4, Lcom/etherealnymph/courseflow/Store$Recording;

    .line 104
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v14

    .line 105
    iget v15, v6, Lcom/etherealnymph/courseflow/Palette;->surface:I

    iget v5, v6, Lcom/etherealnymph/courseflow/Palette;->line:I

    const/high16 v9, 0x41800000    # 16.0f

    invoke-static {v2, v15, v5, v10, v9}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v5

    invoke-virtual {v14, v5}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v5, 0x41400000    # 12.0f

    .line 106
    invoke-static {v2, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-static {v2, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    const/high16 v10, 0x41000000    # 8.0f

    invoke-static {v2, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    invoke-static {v2, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-virtual {v14, v9, v15, v10, v5}, Landroid/view/View;->setPadding(IIII)V

    .line 107
    new-instance v5, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v9, -0x1

    invoke-direct {v5, v9, v7}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    .line 109
    invoke-static {v2, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    iput v9, v5, Landroid/widget/LinearLayout$LayoutParams;->bottomMargin:I

    .line 110
    invoke-virtual {v14, v5}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 112
    iget-object v5, v0, Lcom/etherealnymph/courseflow/RecordingsScreen;->playingId:Ljava/lang/String;

    iget-object v9, v4, Lcom/etherealnymph/courseflow/Store$Recording;->id:Ljava/lang/String;

    invoke-virtual {v5, v9}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v5

    if-eqz v5, :cond_148

    const-string v5, "\u25a0"

    goto :goto_14a

    :cond_148
    const-string v5, "\u25b6"

    :goto_14a
    const/high16 v9, 0x41880000    # 17.0f

    iget v10, v6, Lcom/etherealnymph/courseflow/Palette;->primary:I

    invoke-static {v2, v5, v9, v10, v11}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v5

    .line 113
    invoke-virtual {v5, v13}, Landroid/widget/TextView;->setGravity(I)V

    .line 114
    iget v9, v6, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    const/high16 v15, 0x41400000    # 12.0f

    invoke-static {v2, v9, v15}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v9

    invoke-virtual {v5, v9}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 115
    new-instance v9, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v15, 0x42200000    # 40.0f

    invoke-static {v2, v15}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-static {v2, v15}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    invoke-direct {v9, v8, v15}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v14, v5, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 117
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v8

    .line 118
    invoke-static {v2, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    const/high16 v15, 0x40a00000    # 5.0f

    invoke-static {v2, v15}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    const/4 v12, 0x0

    invoke-virtual {v8, v9, v12, v15, v12}, Landroid/view/View;->setPadding(IIII)V

    .line 119
    iget-object v9, v4, Lcom/etherealnymph/courseflow/Store$Recording;->name:Ljava/lang/String;

    const/high16 v15, 0x41580000    # 13.5f

    iget v13, v6, Lcom/etherealnymph/courseflow/Palette;->ink:I

    invoke-static {v2, v9, v15, v13, v11}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v9

    invoke-virtual {v8, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 120
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v9

    const/high16 v13, 0x40800000    # 4.0f

    .line 121
    invoke-static {v2, v13}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    invoke-virtual {v9, v12, v15, v12, v12}, Landroid/view/View;->setPadding(IIII)V

    .line 122
    sget-object v12, Ljava/util/Locale;->CHINA:Ljava/util/Locale;

    move-object v15, v14

    iget-wide v13, v4, Lcom/etherealnymph/courseflow/Store$Recording;->durationMs:J

    const-wide/32 v16, 0xea60

    div-long v13, v13, v16

    .line 123
    invoke-static {v13, v14}, Ljava/lang/Long;->valueOf(J)Ljava/lang/Long;

    move-result-object v13

    move-object/from16 v16, v8

    iget-wide v7, v4, Lcom/etherealnymph/courseflow/Store$Recording;->durationMs:J

    const-wide/16 v17, 0x3e8

    div-long v7, v7, v17

    const-wide/16 v17, 0x3c

    rem-long v7, v7, v17

    invoke-static {v7, v8}, Ljava/lang/Long;->valueOf(J)Ljava/lang/Long;

    move-result-object v7

    filled-new-array {v13, v7}, [Ljava/lang/Object;

    move-result-object v7

    const-string v8, "%02d:%02d"

    .line 122
    invoke-static {v12, v8, v7}, Ljava/lang/String;->format(Ljava/util/Locale;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v7

    const/high16 v8, 0x41280000    # 10.5f

    .line 124
    invoke-static {v2, v7, v8, v10, v11}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v7

    invoke-virtual {v9, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 125
    new-instance v7, Ljava/text/SimpleDateFormat;

    const-string v10, "M\u6708d\u65e5 HH:mm"

    sget-object v12, Ljava/util/Locale;->CHINA:Ljava/util/Locale;

    invoke-direct {v7, v10, v12}, Ljava/text/SimpleDateFormat;-><init>(Ljava/lang/String;Ljava/util/Locale;)V

    new-instance v10, Ljava/util/Date;

    iget-wide v12, v4, Lcom/etherealnymph/courseflow/Store$Recording;->createdAt:J

    invoke-direct {v10, v12, v13}, Ljava/util/Date;-><init>(J)V

    .line 126
    invoke-virtual {v7, v10}, Ljava/text/DateFormat;->format(Ljava/util/Date;)Ljava/lang/String;

    move-result-object v7

    .line 127
    new-instance v10, Ljava/lang/StringBuilder;

    const-string v12, "  \u00b7  "

    invoke-direct {v10, v12}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v10, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v10}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v7

    iget v10, v6, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const/4 v12, 0x0

    invoke-static {v2, v7, v8, v10, v12}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v7

    .line 128
    invoke-virtual {v9, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    move-object/from16 v7, v16

    .line 129
    invoke-virtual {v7, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 130
    new-instance v8, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v9, 0x3f800000    # 1.0f

    const/4 v13, -0x2

    invoke-direct {v8, v12, v13, v9}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    move-object v14, v15

    invoke-virtual {v14, v7, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const v7, 0x7f03001d

    .line 133
    iget v8, v6, Lcom/etherealnymph/courseflow/Palette;->sub:I

    invoke-static {v2, v7, v8, v6, v12}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v7

    const-string v8, "\u5206\u4eab\u5f55\u97f3"

    .line 134
    invoke-virtual {v7, v8}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 135
    new-instance v8, Lcom/etherealnymph/courseflow/RecordingsScreen$$ExternalSyntheticLambda0;

    invoke-direct {v8, v0, v4, v12}, Lcom/etherealnymph/courseflow/RecordingsScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/RecordingsScreen;Lcom/etherealnymph/courseflow/Store$Recording;I)V

    invoke-virtual {v7, v8}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 136
    invoke-virtual {v14, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const v7, 0x7f03000c

    .line 137
    invoke-static {v2, v7, v10, v6, v12}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v7

    const-string v8, "\u5220\u9664\u5f55\u97f3"

    .line 138
    invoke-virtual {v7, v8}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 139
    new-instance v8, Lcom/etherealnymph/courseflow/RecordingsScreen$$ExternalSyntheticLambda0;

    invoke-direct {v8, v0, v4, v11}, Lcom/etherealnymph/courseflow/RecordingsScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/RecordingsScreen;Lcom/etherealnymph/courseflow/Store$Recording;I)V

    invoke-virtual {v7, v8}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 140
    invoke-virtual {v14, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 142
    new-instance v7, Lcom/etherealnymph/courseflow/RecordingsScreen$$ExternalSyntheticLambda1;

    invoke-direct {v7, v0, v4, v5, v12}, Lcom/etherealnymph/courseflow/RecordingsScreen$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/RecordingsScreen;Lcom/etherealnymph/courseflow/Store$Recording;Landroid/widget/TextView;I)V

    invoke-virtual {v14, v7}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 143
    new-instance v7, Lcom/etherealnymph/courseflow/RecordingsScreen$$ExternalSyntheticLambda1;

    invoke-direct {v7, v0, v4, v5, v11}, Lcom/etherealnymph/courseflow/RecordingsScreen$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/RecordingsScreen;Lcom/etherealnymph/courseflow/Store$Recording;Landroid/widget/TextView;I)V

    invoke-virtual {v5, v7}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 100
    invoke-virtual {v1, v14}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    move v10, v9

    move v9, v12

    move v7, v13

    const/high16 v5, 0x40800000    # 4.0f

    const/high16 v8, 0x41300000    # 11.0f

    const/high16 v12, 0x41200000    # 10.0f

    const/16 v13, 0x11

    goto/16 :goto_f8

    :cond_25c
    return-void
.end method

.method private stopPlayback()V
    .registers 4

    .line 177
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->player:Landroid/media/MediaPlayer;

    const/4 v1, 0x0

    if-eqz v0, :cond_f

    .line 179
    :try_start_5
    invoke-virtual {v0}, Landroid/media/MediaPlayer;->stop()V
    :try_end_8
    .catch Ljava/lang/Exception; {:try_start_5 .. :try_end_8} :catch_8

    .line 182
    :catch_8
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->player:Landroid/media/MediaPlayer;

    invoke-virtual {v0}, Landroid/media/MediaPlayer;->release()V

    .line 183
    iput-object v1, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->player:Landroid/media/MediaPlayer;

    .line 185
    :cond_f
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->playingButton:Landroid/widget/TextView;

    if-eqz v0, :cond_18

    const-string v2, "\u25b6"

    invoke-virtual {v0, v2}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 186
    :cond_18
    iput-object v1, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->playingButton:Landroid/widget/TextView;

    const-string v0, ""

    .line 187
    iput-object v0, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->playingId:Ljava/lang/String;

    return-void
.end method

.method private toggle(Lcom/etherealnymph/courseflow/Store$Recording;Landroid/widget/TextView;)V
    .registers 6

    .line 148
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->playingId:Ljava/lang/String;

    iget-object v1, p1, Lcom/etherealnymph/courseflow/Store$Recording;->id:Ljava/lang/String;

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_17

    iget-object v0, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->player:Landroid/media/MediaPlayer;

    if-eqz v0, :cond_17

    .line 149
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RecordingsScreen;->stopPlayback()V

    const-string p0, "\u25b6"

    .line 150
    invoke-virtual {p2, p0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    return-void

    .line 153
    :cond_17
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RecordingsScreen;->stopPlayback()V

    .line 154
    iget-object v0, p1, Lcom/etherealnymph/courseflow/Store$Recording;->uri:Ljava/lang/String;

    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    iget-object v1, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    if-eqz v0, :cond_2a

    const-string p0, "\u627e\u4e0d\u5230\u5f55\u97f3\u6587\u4ef6"

    .line 155
    invoke-static {v1, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    return-void

    .line 159
    :cond_2a
    :try_start_2a
    new-instance v0, Landroid/media/MediaPlayer;

    invoke-direct {v0}, Landroid/media/MediaPlayer;-><init>()V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->player:Landroid/media/MediaPlayer;

    .line 160
    iget-object v2, p1, Lcom/etherealnymph/courseflow/Store$Recording;->uri:Ljava/lang/String;

    invoke-static {v2}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Landroid/media/MediaPlayer;->setDataSource(Landroid/content/Context;Landroid/net/Uri;)V

    .line 161
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->player:Landroid/media/MediaPlayer;

    invoke-virtual {v0}, Landroid/media/MediaPlayer;->prepare()V

    .line 162
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->player:Landroid/media/MediaPlayer;

    invoke-virtual {v0}, Landroid/media/MediaPlayer;->start()V

    .line 163
    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Recording;->id:Ljava/lang/String;

    iput-object p1, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->playingId:Ljava/lang/String;

    .line 164
    iput-object p2, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->playingButton:Landroid/widget/TextView;

    const-string p1, "\u25a0"

    .line 165
    invoke-virtual {p2, p1}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 166
    iget-object p1, p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->player:Landroid/media/MediaPlayer;

    new-instance v0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda4;

    invoke-direct {v0, p0, p2}, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/RecordingsScreen;Landroid/widget/TextView;)V

    invoke-virtual {p1, v0}, Landroid/media/MediaPlayer;->setOnCompletionListener(Landroid/media/MediaPlayer$OnCompletionListener;)V
    :try_end_59
    .catch Ljava/lang/Exception; {:try_start_2a .. :try_end_59} :catch_5a

    goto :goto_62

    .line 171
    :catch_5a
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RecordingsScreen;->stopPlayback()V

    const-string p0, "\u65e0\u6cd5\u64ad\u653e\u8fd9\u6761\u5f55\u97f3"

    .line 172
    invoke-static {v1, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    :goto_62
    return-void
.end method


# virtual methods
.method public final build()Landroid/view/View;
    .registers 1

    return-object p0
.end method

.method protected final onDetachedFromWindow()V
    .registers 1

    .line 219
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RecordingsScreen;->stopPlayback()V

    .line 220
    invoke-super {p0}, Landroid/view/View;->onDetachedFromWindow()V

    return-void
.end method

.method public final onStop()V
    .registers 1

    .line 55
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RecordingsScreen;->stopPlayback()V

    return-void
.end method
