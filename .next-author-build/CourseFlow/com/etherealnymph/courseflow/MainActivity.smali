.class public Lcom/etherealnymph/courseflow/MainActivity;
.super Landroid/app/Activity;
.source "SourceFile"


# static fields
.field public static final synthetic $r8$clinit:I


# instance fields
.field public agendaSelectedDate:Ljava/lang/String;

.field public agendaWeekMode:Z

.field public agendaWeekOffset:I

.field private attachmentPickerActive:Z

.field private attachmentSink:Lcom/etherealnymph/courseflow/MainActivity$AttachmentSink;

.field private cameraOutput:Landroid/net/Uri;

.field private contentFrame:Landroid/widget/FrameLayout;

.field private dark:Z

.field private navBar:Landroid/widget/LinearLayout;

.field private navHost:Landroid/widget/FrameLayout;

.field private final navItems:Ljava/util/ArrayList;

.field public notesOpenPrivate:Z

.field private notesScreen:Lcom/etherealnymph/courseflow/NotesScreen;

.field private openNewTodo:Z

.field private p:Lcom/etherealnymph/courseflow/Palette;

.field private pendingNotes:Lcom/etherealnymph/courseflow/Store$Vault;

.field private pendingRecordAction:Ljava/lang/Runnable;

.field private pendingTimetable:Lcom/etherealnymph/courseflow/Store$Vault;

.field public scheduleWeekOffset:I

.field private screen:Lcom/etherealnymph/courseflow/MainActivity$Screen;

.field private stack:Landroid/widget/LinearLayout;

.field private store:Lcom/etherealnymph/courseflow/Store;

.field private tab:I


# direct methods
.method public static synthetic $r8$lambda$9RaN4ZJLKawnsLETtxVd4WZmQds(Lcom/etherealnymph/courseflow/MainActivity;Landroid/view/WindowInsets;)V
    .registers 12

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 253
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1e

    const/high16 v2, 0x41300000    # 11.0f

    const/high16 v3, 0x40a00000    # 5.0f

    const/high16 v4, 0x41400000    # 12.0f

    const/4 v5, 0x0

    if-lt v0, v1, :cond_70

    .line 255
    invoke-static {}, Lcom/etherealnymph/courseflow/Ui$$ExternalSyntheticApiModelOutline0;->m()I

    move-result v0

    invoke-static {}, Lcom/etherealnymph/courseflow/Ui$$ExternalSyntheticApiModelOutline0;->m$1()I

    move-result v1

    or-int/2addr v0, v1

    .line 254
    invoke-static {p1, v0}, Lcom/etherealnymph/courseflow/Ui$$ExternalSyntheticApiModelOutline0;->m(Landroid/view/WindowInsets;I)Landroid/graphics/Insets;

    move-result-object v0

    .line 256
    invoke-static {}, Lcom/etherealnymph/courseflow/Ui$$ExternalSyntheticApiModelOutline0;->m$2()I

    move-result v1

    invoke-static {p1, v1}, Lcom/etherealnymph/courseflow/Ui$$ExternalSyntheticApiModelOutline0;->m(Landroid/view/WindowInsets;I)Landroid/graphics/Insets;

    move-result-object v1

    .line 257
    iget v6, v0, Landroid/graphics/Insets;->left:I

    .line 258
    iget v7, v0, Landroid/graphics/Insets;->top:I

    .line 259
    iget v8, v0, Landroid/graphics/Insets;->right:I

    .line 260
    iget v0, v0, Landroid/graphics/Insets;->bottom:I

    .line 261
    invoke-static {}, Lcom/etherealnymph/courseflow/Ui$$ExternalSyntheticApiModelOutline0;->m$2()I

    move-result v9

    invoke-static {p1, v9}, Lcom/etherealnymph/courseflow/Ui$$ExternalSyntheticApiModelOutline0;->m(Landroid/view/WindowInsets;I)Z

    move-result p1

    if-eqz p1, :cond_3d

    iget p1, v1, Landroid/graphics/Insets;->bottom:I

    if-lez p1, :cond_3d

    const/4 p1, 0x1

    goto :goto_3e

    :cond_3d
    move p1, v5

    :goto_3e
    if-eqz p1, :cond_4f

    .line 263
    iget-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->stack:Landroid/widget/LinearLayout;

    iget v0, v1, Landroid/graphics/Insets;->bottom:I

    invoke-virtual {p1, v5, v7, v5, v0}, Landroid/view/View;->setPadding(IIII)V

    .line 264
    iget-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->navHost:Landroid/widget/FrameLayout;

    const/16 v0, 0x8

    invoke-virtual {p1, v0}, Landroid/view/View;->setVisibility(I)V

    goto :goto_9b

    .line 266
    :cond_4f
    iget-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->stack:Landroid/widget/LinearLayout;

    invoke-virtual {p1, v5, v7, v5, v5}, Landroid/view/View;->setPadding(IIII)V

    .line 267
    iget-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->navHost:Landroid/widget/FrameLayout;

    invoke-virtual {p1, v5}, Landroid/view/View;->setVisibility(I)V

    .line 268
    iget-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->navHost:Landroid/widget/FrameLayout;

    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    invoke-static {p0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    .line 269
    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-static {p0, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    add-int/2addr v2, v0

    .line 268
    invoke-virtual {p1, v1, v3, v4, v2}, Landroid/view/View;->setPadding(IIII)V

    goto :goto_9b

    .line 272
    :cond_70
    invoke-virtual {p1}, Landroid/view/WindowInsets;->getSystemWindowInsetLeft()I

    move-result v6

    .line 273
    invoke-virtual {p1}, Landroid/view/WindowInsets;->getSystemWindowInsetTop()I

    move-result v0

    .line 274
    invoke-virtual {p1}, Landroid/view/WindowInsets;->getSystemWindowInsetRight()I

    move-result v8

    .line 275
    invoke-virtual {p1}, Landroid/view/WindowInsets;->getSystemWindowInsetBottom()I

    move-result p1

    .line 276
    iget-object v1, p0, Lcom/etherealnymph/courseflow/MainActivity;->stack:Landroid/widget/LinearLayout;

    invoke-virtual {v1, v5, v0, v5, v5}, Landroid/view/View;->setPadding(IIII)V

    .line 277
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->navHost:Landroid/widget/FrameLayout;

    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    invoke-static {p0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    .line 278
    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-static {p0, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    add-int/2addr v2, p1

    .line 277
    invoke-virtual {v0, v1, v3, v4, v2}, Landroid/view/View;->setPadding(IIII)V

    .line 280
    :goto_9b
    iget-object p0, p0, Lcom/etherealnymph/courseflow/MainActivity;->contentFrame:Landroid/widget/FrameLayout;

    invoke-virtual {p0, v6, v5, v8, v5}, Landroid/view/View;->setPadding(IIII)V

    return-void
.end method

.method public static synthetic $r8$lambda$KFR9-Sl-vIiDxg9WuqMV0XN7Rvg(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Vault;)V
    .registers 4

    .line 800
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->store:Lcom/etherealnymph/courseflow/Store;

    .line 800
    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :goto_a
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_1a

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$Todo;

    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Pickers;->cancel(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;)V

    goto :goto_a

    .line 801
    :cond_1a
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->store:Lcom/etherealnymph/courseflow/Store;

    const/4 v1, 0x1

    invoke-virtual {v0, p1, v1}, Lcom/etherealnymph/courseflow/Store;->applyNotesBundle(Lcom/etherealnymph/courseflow/Store$Vault;Z)Lcom/etherealnymph/courseflow/Store$ImportResult;

    move-result-object p1

    const/4 v0, 0x0

    .line 802
    iput-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->pendingNotes:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 803
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->rescheduleAll(Landroid/content/Context;)V

    .line 804
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    .line 805
    invoke-direct {p0, p1}, Lcom/etherealnymph/courseflow/MainActivity;->importToast(Lcom/etherealnymph/courseflow/Store$ImportResult;)V

    return-void
.end method

.method public static synthetic $r8$lambda$RAW-Hv0kfG2O8LCXa7_sjNVrzjc(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 7

    const-string v0, "courseflow"

    const/4 v1, 0x0

    .line 157
    invoke-virtual {p0, v0, v1}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object v0

    .line 157
    invoke-interface {v0}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object v0

    const-string v2, "intro_done"

    const/4 v3, 0x1

    invoke-interface {v0, v2, v3}, Landroid/content/SharedPreferences$Editor;->putBoolean(Ljava/lang/String;Z)Landroid/content/SharedPreferences$Editor;

    move-result-object v0

    invoke-interface {v0}, Landroid/content/SharedPreferences$Editor;->apply()V

    .line 158
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->store:Lcom/etherealnymph/courseflow/Store;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :goto_1f
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_2f

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Todo;

    invoke-static {p0, v2}, Lcom/etherealnymph/courseflow/Pickers;->cancel(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;)V

    goto :goto_1f

    .line 159
    :cond_2f
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->store:Lcom/etherealnymph/courseflow/Store;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    new-instance v2, Lcom/etherealnymph/courseflow/Store$Vault;

    const/4 v4, 0x2

    invoke-direct {v2, v4}, Lcom/etherealnymph/courseflow/Store$Vault;-><init>(I)V

    iput-object v2, v0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 160
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->store:Lcom/etherealnymph/courseflow/Store;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->clear()V

    .line 161
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->store:Lcom/etherealnymph/courseflow/Store;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->clear()V

    .line 162
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->store:Lcom/etherealnymph/courseflow/Store;

    iget-object v2, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    const/4 v4, 0x0

    iput-object v4, v2, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 163
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 164
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 165
    invoke-virtual {p0, v1, v3}, Lcom/etherealnymph/courseflow/MainActivity;->showTab(IZ)V

    .line 166
    invoke-virtual {p0, v1}, Lcom/etherealnymph/courseflow/MainActivity;->maybeAskNotifications(Z)V

    const-string p1, "\u5df2\u521b\u5efa\u7a7a\u767d\u8bfe\u8868"

    .line 167
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    return-void
.end method

.method public static $r8$lambda$XMq2hyIEEGkCnUNHpAZvwbqQZbM(Lcom/etherealnymph/courseflow/MainActivity;)V
    .registers 4

    .line 648
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->store:Lcom/etherealnymph/courseflow/Store;

    .line 648
    invoke-virtual {v0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    invoke-static {}, Lcom/etherealnymph/courseflow/Store;->builtInSemesterTimetable()Lcom/etherealnymph/courseflow/Store$Vault;

    move-result-object v1

    .line 1133
    iget-object v2, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iput-object v1, v2, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 1134
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Store;->save()V

    const/4 v0, 0x0

    .line 649
    iput v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->scheduleWeekOffset:I

    .line 650
    iput v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->agendaWeekOffset:I

    const/4 v1, 0x1

    .line 651
    invoke-virtual {p0, v0, v1}, Lcom/etherealnymph/courseflow/MainActivity;->showTab(IZ)V

    const-string v0, "\u5185\u7f6e\u8bfe\u8868\u5df2\u8f7d\u5165"

    .line 652
    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    return-void
.end method

.method public static synthetic $r8$lambda$YzNG9fgXqaR9jutbX_JCZeD9SIM(Lcom/etherealnymph/courseflow/MainActivity;Ljava/util/ArrayList;)V
    .registers 3

    .line 623
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->store:Lcom/etherealnymph/courseflow/Store;

    .line 623
    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {v0, p1}, Ljava/util/ArrayList;->addAll(Ljava/util/Collection;)Z

    .line 624
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->store:Lcom/etherealnymph/courseflow/Store;

    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 625
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Pickers;->restoreFuture(Landroid/content/Context;Ljava/lang/Iterable;)V

    const/4 p1, 0x3

    const/4 v0, 0x1

    .line 626
    invoke-virtual {p0, p1, v0}, Lcom/etherealnymph/courseflow/MainActivity;->showTab(IZ)V

    const-string p1, "\u5f85\u529e\u5df2\u5bfc\u5165"

    .line 627
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    return-void
.end method

.method public static synthetic $r8$lambda$Z4ALQfbHPbX4IqG7yeJOyQqil5A(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 5

    .line 789
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->store:Lcom/etherealnymph/courseflow/Store;

    const/4 v1, 0x0

    .line 789
    invoke-virtual {v0, p1, v1}, Lcom/etherealnymph/courseflow/Store;->applyNotesBundle(Lcom/etherealnymph/courseflow/Store$Vault;Z)Lcom/etherealnymph/courseflow/Store$ImportResult;

    move-result-object p1

    const/4 v0, 0x0

    .line 790
    iput-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->pendingNotes:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 791
    invoke-virtual {p2}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 792
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->rescheduleAll(Landroid/content/Context;)V

    .line 793
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    .line 794
    invoke-direct {p0, p1}, Lcom/etherealnymph/courseflow/MainActivity;->importToast(Lcom/etherealnymph/courseflow/Store$ImportResult;)V

    return-void
.end method

.method public static synthetic $r8$lambda$bT2H01ZMEjEFjuJtRDKnIm1rEzM(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Vault;)V
    .registers 9

    .line 798
    iget-object v1, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v2, "\u786e\u8ba4\u66ff\u6362\uff1f"

    const-string v3, "\u73b0\u6709\u7684\u5168\u90e8\u666e\u901a\u7b14\u8bb0\u548c\u5f85\u529e\u4f1a\u88ab\u5bfc\u5165\u6587\u4ef6\u66ff\u6362\uff0c\u6b64\u64cd\u4f5c\u65e0\u6cd5\u64a4\u9500\u3002"

    const-string v4, "\u66ff\u6362"

    const/4 v5, 0x1

    .line 798
    new-instance v6, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda8;

    const/4 v0, 0x2

    invoke-direct {v6, p0, p1, v0}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda8;-><init>(Landroid/view/KeyEvent$Callback;Ljava/lang/Object;I)V

    move-object v0, p0

    invoke-static/range {v0 .. v6}, Lcom/etherealnymph/courseflow/Sheet;->confirm(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    return-void
.end method

.method public static $r8$lambda$dKPC2B8uKZj11VSXk8iGLSrYnuY(Lcom/etherealnymph/courseflow/MainActivity;)V
    .registers 9

    .line 131
    invoke-virtual {p0}, Landroid/app/Activity;->isFinishing()Z

    move-result v0

    if-nez v0, :cond_b9

    .line 131
    invoke-virtual {p0}, Landroid/app/Activity;->isDestroyed()Z

    move-result v0

    if-eqz v0, :cond_e

    goto/16 :goto_b9

    .line 132
    :cond_e
    new-instance v0, Lcom/etherealnymph/courseflow/Sheet;

    iget-object v1, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v2, "\u6b22\u8fce\u6765\u5230\u65f6\u5c7f"

    const-string v3, "\u63d0\u524d\u5b89\u6392\u4e00\u5468\u7684\u5b66\u4e60\u548c\u751f\u6d3b"

    invoke-direct {v0, p0, v1, v2, v3}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    .line 133
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v1

    const/16 v2, 0x11

    .line 134
    invoke-virtual {v1, v2}, Landroid/widget/LinearLayout;->setGravity(I)V

    const/high16 v2, 0x41200000    # 10.0f

    .line 135
    invoke-static {p0, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    const/high16 v3, 0x41900000    # 18.0f

    invoke-static {p0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    const/4 v4, 0x0

    invoke-virtual {v1, v4, v2, v4, v3}, Landroid/view/View;->setPadding(IIII)V

    .line 136
    new-instance v2, Landroid/widget/ImageView;

    invoke-direct {v2, p0}, Landroid/widget/ImageView;-><init>(Landroid/content/Context;)V

    const v3, 0x7f030001

    .line 137
    invoke-virtual {v2, v3}, Landroid/widget/ImageView;->setImageResource(I)V

    const/4 v3, 0x2

    .line 138
    invoke-virtual {v2, v3}, Landroid/view/View;->setImportantForAccessibility(I)V

    .line 139
    new-instance v5, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v6, 0x429c0000    # 78.0f

    invoke-static {p0, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-static {p0, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-direct {v5, v7, v6}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v1, v2, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 140
    invoke-virtual {v0, v1}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 142
    iget-object v1, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v1, v1, Lcom/etherealnymph/courseflow/Palette;->sub:I

    const-string v2, "\u5728\u8fd9\u91cc\u7ba1\u7406\u8bfe\u8868\u3001\u65e5\u7a0b\u3001\u7b14\u8bb0\u548c\u5f85\u529e\u3002\u6570\u636e\u4fdd\u5b58\u5728\u672c\u673a\uff0c\u79bb\u7ebf\u4e5f\u80fd\u7528\u3002\n\n\u9009\u62e9\u793a\u4f8b\u8bfe\u8868\uff0c\u6216\u4ece\u7a7a\u767d\u8bfe\u8868\u5f00\u59cb\u3002"

    const/high16 v5, 0x41500000    # 13.0f

    invoke-static {p0, v2, v5, v1, v4}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v1

    const/high16 v2, 0x40800000    # 4.0f

    .line 146
    invoke-static {p0, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    int-to-float v2, v2

    const/high16 v5, 0x3f800000    # 1.0f

    invoke-virtual {v1, v2, v5}, Landroid/widget/TextView;->setLineSpacing(FF)V

    .line 147
    invoke-virtual {v0, v1}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v1, "\u770b\u770b\u793a\u4f8b"

    .line 149
    iget-object v2, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-static {p0, v1, v2}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v1

    .line 150
    new-instance v2, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda9;

    invoke-direct {v2, p0, v0, v4}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda9;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Sheet;I)V

    invoke-virtual {v1, v2}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    const-string v2, "\u4ece\u7a7a\u767d\u5f00\u59cb"

    .line 155
    iget-object v4, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-static {p0, v2, v4}, Lcom/etherealnymph/courseflow/Ui;->secondaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v2

    .line 156
    new-instance v4, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda9;

    invoke-direct {v4, p0, v0, v3}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda9;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Sheet;I)V

    invoke-virtual {v2, v4}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 169
    invoke-virtual {v0, v2, v1}, Lcom/etherealnymph/courseflow/Sheet;->actions(Landroid/widget/TextView;Landroid/widget/TextView;)V

    .line 170
    iget-object v1, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v1, v1, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const-string v2, "\u7a0d\u540e\u51b3\u5b9a\uff0c\u5148\u770b\u770b\u793a\u4f8b"

    invoke-static {p0, v2, v1}, Lcom/etherealnymph/courseflow/Ui;->textButton(Landroid/content/Context;Ljava/lang/String;I)Landroid/widget/TextView;

    move-result-object v1

    .line 171
    new-instance v2, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda9;

    const/4 v3, 0x3

    invoke-direct {v2, p0, v0, v3}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda9;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Sheet;I)V

    invoke-virtual {v1, v2}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 176
    invoke-virtual {v0, v1}, Lcom/etherealnymph/courseflow/Sheet;->addFooter(Landroid/widget/TextView;)V

    .line 177
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Sheet;->dialog()Landroid/app/Dialog;

    move-result-object v1

    new-instance v2, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda10;

    invoke-direct {v2, p0}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda10;-><init>(Lcom/etherealnymph/courseflow/MainActivity;)V

    invoke-virtual {v1, v2}, Landroid/app/Dialog;->setOnDismissListener(Landroid/content/DialogInterface$OnDismissListener;)V

    .line 179
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    :cond_b9
    :goto_b9
    return-void
.end method

.method public static $r8$lambda$fuS_eRII1W0OSbmbLnuj9tEZ8rw(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Vault;)V
    .registers 4

    .line 762
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->store:Lcom/etherealnymph/courseflow/Store;

    .line 1133
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    .line 1133
    iput-object p1, v1, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 1134
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Store;->save()V

    const/4 p1, 0x0

    .line 763
    iput-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->pendingTimetable:Lcom/etherealnymph/courseflow/Store$Vault;

    const/4 p1, 0x0

    .line 764
    iput p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->scheduleWeekOffset:I

    .line 765
    iput p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->agendaWeekOffset:I

    const-string v0, "\u8bfe\u7a0b\u8868\u5df2\u5bfc\u5165"

    .line 766
    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    const/4 v0, 0x1

    .line 767
    invoke-virtual {p0, p1, v0}, Lcom/etherealnymph/courseflow/MainActivity;->showTab(IZ)V

    return-void
.end method

.method public constructor <init>()V
    .registers 2

    .line 34
    invoke-direct {p0}, Landroid/app/Activity;-><init>()V

    const/4 v0, 0x0

    .line 68
    iput v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->tab:I

    .line 73
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->navItems:Ljava/util/ArrayList;

    .line 83
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v0

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->agendaSelectedDate:Ljava/lang/String;

    return-void
.end method

.method private addNav(IILjava/lang/String;)V
    .registers 12

    .line 300
    new-instance v0, Landroid/widget/LinearLayout;

    invoke-direct {v0, p0}, Landroid/widget/LinearLayout;-><init>(Landroid/content/Context;)V

    const/4 v1, 0x1

    .line 301
    invoke-virtual {v0, v1}, Landroid/widget/LinearLayout;->setOrientation(I)V

    const/16 v2, 0x11

    .line 302
    invoke-virtual {v0, v2}, Landroid/widget/LinearLayout;->setGravity(I)V

    .line 303
    invoke-virtual {v0, v1}, Landroid/view/View;->setClickable(Z)V

    .line 304
    invoke-virtual {v0, v1}, Landroid/view/View;->setFocusable(Z)V

    .line 305
    new-instance v3, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda0;

    invoke-direct {v3, p0, p1, v1}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda0;-><init>(Ljava/lang/Object;II)V

    invoke-virtual {v0, v3}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 307
    new-instance v3, Landroid/widget/FrameLayout;

    invoke-direct {v3, p0}, Landroid/widget/FrameLayout;-><init>(Landroid/content/Context;)V

    const/4 v4, 0x0

    const/high16 v5, 0x41600000    # 14.0f

    .line 308
    invoke-static {p0, v4, v5}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v5

    invoke-virtual {v3, v5}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 309
    new-instance v5, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v6, 0x42200000    # 40.0f

    invoke-static {p0, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    const/high16 v7, 0x41d80000    # 27.0f

    invoke-static {p0, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-direct {v5, v6, v7}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    .line 310
    invoke-virtual {v0, v3, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 311
    iget-object v5, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v5, v5, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const/16 v6, 0x15

    invoke-static {p0, p2, v6, v5}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object p2

    .line 312
    new-instance v5, Landroid/widget/FrameLayout$LayoutParams;

    const/high16 v6, 0x41a80000    # 21.0f

    invoke-static {p0, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-static {p0, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-direct {v5, v7, v6}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    .line 313
    iput v2, v5, Landroid/widget/FrameLayout$LayoutParams;->gravity:I

    .line 314
    invoke-virtual {v3, p2, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 316
    iget-object v2, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v2, v2, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const/high16 v5, 0x41180000    # 9.5f

    invoke-static {p0, p3, v5, v2, v1}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v1

    .line 317
    new-instance v2, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v5, -0x2

    invoke-direct {v2, v5, v5}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v6, 0x40400000    # 3.0f

    .line 319
    invoke-static {p0, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    iput v6, v2, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 320
    invoke-virtual {v0, v1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 321
    invoke-virtual {v0, p3}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 322
    iget-object p3, p0, Lcom/etherealnymph/courseflow/MainActivity;->navBar:Landroid/widget/LinearLayout;

    new-instance v2, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v6, 0x3f800000    # 1.0f

    invoke-direct {v2, v4, v5, v6}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {p3, v0, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 324
    iget-object p0, p0, Lcom/etherealnymph/courseflow/MainActivity;->navItems:Ljava/util/ArrayList;

    new-instance p3, Lcom/etherealnymph/courseflow/MainActivity$NavItem;

    invoke-direct {p3, v3, p2, v1, p1}, Lcom/etherealnymph/courseflow/MainActivity$NavItem;-><init>(Landroid/widget/FrameLayout;Landroid/widget/ImageView;Landroid/widget/TextView;I)V

    invoke-virtual {p0, p3}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    return-void
.end method

.method private confirmNotesImport()V
    .registers 7

    .line 772
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->pendingNotes:Lcom/etherealnymph/courseflow/Store$Vault;

    if-nez v0, :cond_5

    return-void

    .line 774
    :cond_5
    new-instance v1, Lcom/etherealnymph/courseflow/Sheet;

    iget-object v2, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v3, "\u5bfc\u5165\u7b14\u8bb0\u4e0e\u5f85\u529e"

    const-string v4, "\u9009\u62e9\u4e00\u79cd\u5408\u5e76\u65b9\u5f0f"

    invoke-direct {v1, p0, v2, v3, v4}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    .line 775
    iget-object v2, v0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v2}, Ljava/util/ArrayList;->size()I

    move-result v2

    iget-object v3, v0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    check-cast v3, Ljava/util/ArrayList;

    invoke-virtual {v3}, Ljava/util/ArrayList;->size()I

    move-result v3

    new-instance v4, Ljava/lang/StringBuilder;

    const-string v5, "\u7b14\u8bb0 "

    invoke-direct {v4, v5}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v4, v2}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v2, " \u6761   \u00b7   \u5f85\u529e "

    invoke-virtual {v4, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4, v3}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v2, " \u6761"

    invoke-virtual {v4, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    .line 776
    iget-object v3, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v3, v3, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/4 v4, 0x1

    const/high16 v5, 0x41600000    # 14.0f

    invoke-static {p0, v2, v5, v3, v4}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v2

    .line 777
    invoke-virtual {v1, v2}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 780
    iget-object v2, v0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Vault;

    if-eqz v2, :cond_50

    const-string v2, "\u6587\u4ef6\u8fd8\u5305\u542b\u52a0\u5bc6\u7684\u79c1\u5bc6\u7b14\u8bb0\u3002\u53ea\u6709\u5728\u5f53\u524d\u79c1\u5bc6\u7a7a\u95f4\u4e3a\u7a7a\u6216\u5bc6\u7801\u76f8\u540c\u65f6\u624d\u4f1a\u4e00\u5e76\u5bfc\u5165\uff1b\u5bc6\u7801\u4e0d\u4f1a\u88ab\u5199\u5165\u6587\u4ef6\u3002"

    goto :goto_52

    :cond_50
    const-string v2, "\u5bfc\u5165\u4e0d\u4f1a\u6539\u52a8\u8bfe\u7a0b\u8868\u3002"

    .line 782
    :goto_52
    iget-object v3, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v3, v3, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const/high16 v4, 0x41480000    # 12.5f

    const/4 v5, 0x0

    .line 779
    invoke-static {p0, v2, v4, v3, v5}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v2

    const/high16 v3, 0x41000000    # 8.0f

    .line 784
    invoke-static {p0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-static {p0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-virtual {v2, v5, v4, v5, v3}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 785
    invoke-virtual {v1, v2}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v2, "\u5408\u5e76\u5230\u73b0\u6709\u5185\u5bb9"

    .line 787
    iget-object v3, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-static {p0, v2, v3}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v2

    .line 788
    new-instance v3, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;

    const/4 v4, 0x5

    invoke-direct {v3, p0, v0, v1, v4}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v2, v3}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    const-string v3, "\u66ff\u6362\u73b0\u6709\u7b14\u8bb0\u4e0e\u5f85\u529e"

    .line 796
    iget-object v4, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-static {p0, v3, v4}, Lcom/etherealnymph/courseflow/Ui;->secondaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v3

    .line 797
    new-instance v4, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;

    const/4 v5, 0x6

    invoke-direct {v4, p0, v0, v5}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v3, v4}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 808
    new-instance v0, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v4, -0x1

    const/4 v5, -0x2

    invoke-direct {v0, v4, v5}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v4, 0x40c00000    # 6.0f

    .line 810
    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    iput v4, v0, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 811
    invoke-virtual {v1, v2}, Lcom/etherealnymph/courseflow/Sheet;->addFooter(Landroid/widget/TextView;)V

    .line 812
    invoke-virtual {v1, v3, v0}, Lcom/etherealnymph/courseflow/Sheet;->addFooter(Landroid/widget/TextView;Landroid/widget/LinearLayout$LayoutParams;)V

    .line 813
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v0, v0, Lcom/etherealnymph/courseflow/Palette;->sub:I

    const-string v2, "\u53d6\u6d88"

    invoke-static {p0, v2, v0}, Lcom/etherealnymph/courseflow/Ui;->textButton(Landroid/content/Context;Ljava/lang/String;I)Landroid/widget/TextView;

    move-result-object p0

    .line 814
    new-instance v0, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda0;

    const/4 v2, 0x2

    invoke-direct {v0, v1, v2}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/Sheet;I)V

    invoke-virtual {p0, v0}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 815
    invoke-virtual {v1, p0}, Lcom/etherealnymph/courseflow/Sheet;->addFooter(Landroid/widget/TextView;)V

    .line 816
    invoke-virtual {v1}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method private confirmTimetableImport()V
    .registers 11

    .line 753
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->pendingTimetable:Lcom/etherealnymph/courseflow/Store$Vault;

    if-nez v0, :cond_5

    return-void

    .line 755
    :cond_5
    new-instance v1, Ljava/lang/StringBuilder;

    const-string v2, "\u5b66\u671f\uff1a"

    invoke-direct {v1, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    .line 756
    iget-object v2, v0, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v2, "\n\u7b2c\u4e00\u5468\uff1a"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 757
    iget-object v2, v0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    check-cast v2, Ljava/lang/String;

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v2, "\uff08\u5468\u4e00\uff09\n\u65f6\u95f4\u6bb5\uff1a"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 758
    iget-object v2, v0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v2}, Ljava/util/ArrayList;->size()I

    move-result v2

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v2, " \u4e2a\n\u8bfe\u7a0b\uff1a"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 759
    iget-object v2, v0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v2, Ljava/util/ArrayList;

    invoke-virtual {v2}, Ljava/util/ArrayList;->size()I

    move-result v2

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v2, " \u95e8\n\n\u5bfc\u5165\u4f1a\u66ff\u6362\u5f53\u524d\u8bfe\u7a0b\u8868\uff0c\u7b14\u8bb0\u4e0e\u5f85\u529e\u4e0d\u53d7\u5f71\u54cd\u3002"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 761
    iget-object v4, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v5, "\u5bfc\u5165\u8fd9\u4efd\u8bfe\u7a0b\u8868\uff1f"

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v6

    const-string v7, "\u66ff\u6362\u5e76\u5bfc\u5165"

    const/4 v8, 0x0

    new-instance v9, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda8;

    const/4 v1, 0x0

    invoke-direct {v9, p0, v0, v1}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda8;-><init>(Landroid/view/KeyEvent$Callback;Ljava/lang/Object;I)V

    move-object v3, p0

    invoke-static/range {v3 .. v9}, Lcom/etherealnymph/courseflow/Sheet;->confirm(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    return-void
.end method

.method private confirmTodoImport(Ljava/util/ArrayList;)V
    .registers 9

    .line 620
    iget-object v1, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-virtual {p1}, Ljava/util/ArrayList;->size()I

    move-result v0

    new-instance v2, Ljava/lang/StringBuilder;

    const-string v3, "\u5bfc\u5165 "

    invoke-direct {v2, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v0, " \u9879\u5f85\u529e\uff1f"

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    const-string v3, "\u5c06\u5408\u5e76\u5230\u73b0\u6709\u5f85\u529e\uff1b\u6b63\u6587\u4e2d\u7684\u65f6\u95f4\u4f1a\u5c3d\u91cf\u81ea\u52a8\u8bc6\u522b\u4e3a\u622a\u6b62\u63d0\u9192\u3002"

    const-string v4, "\u5bfc\u5165\u5f85\u529e"

    const/4 v5, 0x0

    new-instance v6, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda8;

    const/4 v0, 0x1

    invoke-direct {v6, p0, p1, v0}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda8;-><init>(Landroid/view/KeyEvent$Callback;Ljava/lang/Object;I)V

    move-object v0, p0

    invoke-static/range {v0 .. v6}, Lcom/etherealnymph/courseflow/Sheet;->confirm(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    return-void
.end method

.method private importToast(Lcom/etherealnymph/courseflow/Store$ImportResult;)V
    .registers 7

    .line 820
    new-instance v0, Ljava/lang/StringBuilder;

    iget v1, p1, Lcom/etherealnymph/courseflow/Store$ImportResult;->notes:I

    iget v2, p1, Lcom/etherealnymph/courseflow/Store$ImportResult;->todos:I

    new-instance v3, Ljava/lang/StringBuilder;

    const-string v4, "\u5df2\u5bfc\u5165 "

    invoke-direct {v3, v4}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v3, v1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v1, " \u6761\u7b14\u8bb0\u3001"

    invoke-virtual {v3, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3, v2}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v1, " \u6761\u5f85\u529e"

    invoke-virtual {v3, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    .line 821
    iget-boolean v1, p1, Lcom/etherealnymph/courseflow/Store$ImportResult;->privateSkipped:Z

    if-eqz v1, :cond_2e

    const-string p1, "\uff1b\u79c1\u5bc6\u7b14\u8bb0\u56e0\u5bc6\u7801\u4e0d\u540c\u672a\u5bfc\u5165"

    .line 822
    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    goto :goto_37

    .line 823
    :cond_2e
    iget-boolean p1, p1, Lcom/etherealnymph/courseflow/Store$ImportResult;->privateImported:Z

    if-eqz p1, :cond_37

    const-string p1, "\uff1b\u79c1\u5bc6\u7b14\u8bb0\u5df2\u52a0\u5bc6\u5bfc\u5165"

    .line 824
    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 826
    :cond_37
    :goto_37
    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    return-void
.end method

.method private openAppSettings()V
    .registers 5

    .line 470
    new-instance v0, Landroid/content/Intent;

    .line 471
    invoke-virtual {p0}, Landroid/content/Context;->getPackageName()Ljava/lang/String;

    move-result-object v1

    new-instance v2, Ljava/lang/StringBuilder;

    const-string v3, "package:"

    invoke-direct {v2, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-static {v1}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v1

    const-string v2, "android.settings.APPLICATION_DETAILS_SETTINGS"

    invoke-direct {v0, v2, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V

    .line 473
    :try_start_1d
    invoke-virtual {p0, v0}, Landroid/content/Context;->startActivity(Landroid/content/Intent;)V
    :try_end_20
    .catch Ljava/lang/Exception; {:try_start_1d .. :try_end_20} :catch_20

    :catch_20
    return-void
.end method

.method private readUri(Landroid/net/Uri;)Ljava/lang/String;
    .registers 7

    .line 846
    invoke-virtual {p0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object p0

    invoke-virtual {p0, p1}, Landroid/content/ContentResolver;->openInputStream(Landroid/net/Uri;)Ljava/io/InputStream;

    move-result-object p0

    if-eqz p0, :cond_3b

    .line 848
    :try_start_a
    new-instance p1, Ljava/io/ByteArrayOutputStream;

    invoke-direct {p1}, Ljava/io/ByteArrayOutputStream;-><init>()V

    const/16 v0, 0x2000

    new-array v0, v0, [B

    const/4 v1, 0x0

    move v2, v1

    .line 852
    :goto_15
    invoke-virtual {p0, v0}, Ljava/io/InputStream;->read([B)I

    move-result v3

    const/4 v4, -0x1

    if-eq v3, v4, :cond_2d

    add-int/2addr v2, v3

    const/high16 v4, 0x800000

    if-gt v2, v4, :cond_25

    .line 855
    invoke-virtual {p1, v0, v1, v3}, Ljava/io/ByteArrayOutputStream;->write([BII)V

    goto :goto_15

    .line 854
    :cond_25
    new-instance p1, Ljava/lang/Exception;

    const-string v0, "\u6587\u4ef6\u8fc7\u5927\uff08\u4e0a\u9650 8 MB\uff09"

    invoke-direct {p1, v0}, Ljava/lang/Exception;-><init>(Ljava/lang/String;)V

    throw p1

    .line 857
    :cond_2d
    sget-object v0, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {v0}, Ljava/nio/charset/Charset;->name()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p1, v0}, Ljava/io/ByteArrayOutputStream;->toString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1
    :try_end_37
    .catchall {:try_start_a .. :try_end_37} :catchall_43

    .line 858
    invoke-virtual {p0}, Ljava/io/InputStream;->close()V

    return-object p1

    .line 847
    :cond_3b
    :try_start_3b
    new-instance p1, Ljava/lang/Exception;

    const-string v0, "\u65e0\u6cd5\u8bfb\u53d6\u6240\u9009\u6587\u4ef6"

    invoke-direct {p1, v0}, Ljava/lang/Exception;-><init>(Ljava/lang/String;)V

    throw p1
    :try_end_43
    .catchall {:try_start_3b .. :try_end_43} :catchall_43

    :catchall_43
    move-exception p1

    if-eqz p0, :cond_4e

    .line 846
    :try_start_46
    invoke-virtual {p0}, Ljava/io/InputStream;->close()V
    :try_end_49
    .catchall {:try_start_46 .. :try_end_49} :catchall_4a

    goto :goto_4e

    :catchall_4a
    move-exception p0

    invoke-virtual {p1, p0}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :cond_4e
    :goto_4e
    throw p1
.end method

.method private writeUri(Landroid/net/Uri;Ljava/lang/String;)V
    .registers 6

    const/4 v0, 0x0

    .line 833
    :try_start_1
    invoke-virtual {p0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v1

    const-string v2, "wt"

    invoke-virtual {v1, p1, v2}, Landroid/content/ContentResolver;->openOutputStream(Landroid/net/Uri;Ljava/lang/String;)Ljava/io/OutputStream;

    move-result-object p0
    :try_end_b
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_b} :catch_f
    .catchall {:try_start_1 .. :try_end_b} :catchall_d

    :goto_b
    move-object v0, p0

    goto :goto_1a

    :catchall_d
    move-exception p0

    goto :goto_34

    .line 835
    :catch_f
    :try_start_f
    invoke-virtual {p0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object p0

    const-string v1, "w"

    invoke-virtual {p0, p1, v1}, Landroid/content/ContentResolver;->openOutputStream(Landroid/net/Uri;Ljava/lang/String;)Ljava/io/OutputStream;

    move-result-object p0

    goto :goto_b

    :goto_1a
    if-eqz v0, :cond_2c

    .line 838
    sget-object p0, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {p2, p0}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object p0

    invoke-virtual {v0, p0}, Ljava/io/OutputStream;->write([B)V

    .line 839
    invoke-virtual {v0}, Ljava/io/OutputStream;->flush()V
    :try_end_28
    .catchall {:try_start_f .. :try_end_28} :catchall_d

    .line 841
    invoke-virtual {v0}, Ljava/io/OutputStream;->close()V

    return-void

    .line 837
    :cond_2c
    :try_start_2c
    new-instance p0, Ljava/lang/Exception;

    const-string p1, "\u65e0\u6cd5\u5199\u5165\u6240\u9009\u6587\u4ef6"

    invoke-direct {p0, p1}, Ljava/lang/Exception;-><init>(Ljava/lang/String;)V

    throw p0
    :try_end_34
    .catchall {:try_start_2c .. :try_end_34} :catchall_d

    :goto_34
    if-eqz v0, :cond_39

    .line 841
    invoke-virtual {v0}, Ljava/io/OutputStream;->close()V

    .line 842
    :cond_39
    throw p0
.end method


# virtual methods
.method protected final attachBaseContext(Landroid/content/Context;)V
    .registers 2

    .line 100
    invoke-super {p0, p1}, Landroid/app/Activity;->attachBaseContext(Landroid/content/Context;)V

    .line 101
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->apply(Landroid/app/Activity;)V

    return-void
.end method

.method public final captureImage(Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;)V
    .registers 8

    const-string v0, "courseflow_"

    .line 551
    :try_start_2
    new-instance v1, Landroid/content/ContentValues;

    invoke-direct {v1}, Landroid/content/ContentValues;-><init>()V

    const-string v2, "_display_name"

    .line 553
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v3

    new-instance v5, Ljava/lang/StringBuilder;

    invoke-direct {v5, v0}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v5, v3, v4}, Ljava/lang/StringBuilder;->append(J)Ljava/lang/StringBuilder;

    const-string v0, ".jpg"

    invoke-virtual {v5, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    .line 552
    invoke-virtual {v1, v2, v0}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/String;)V

    const-string v0, "mime_type"

    const-string v2, "image/jpeg"

    .line 554
    invoke-virtual {v1, v0, v2}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/String;)V

    .line 555
    invoke-virtual {p0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    sget-object v2, Landroid/provider/MediaStore$Images$Media;->EXTERNAL_CONTENT_URI:Landroid/net/Uri;

    invoke-virtual {v0, v2, v1}, Landroid/content/ContentResolver;->insert(Landroid/net/Uri;Landroid/content/ContentValues;)Landroid/net/Uri;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->cameraOutput:Landroid/net/Uri;

    if-nez v0, :cond_3c

    const-string p1, "\u65e0\u6cd5\u521b\u5efa\u7167\u7247\u6587\u4ef6"

    .line 558
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    return-void

    .line 561
    :cond_3c
    iput-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->attachmentSink:Lcom/etherealnymph/courseflow/MainActivity$AttachmentSink;

    const/4 p1, 0x1

    .line 562
    iput-boolean p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->attachmentPickerActive:Z

    .line 563
    new-instance p1, Landroid/content/Intent;

    const-string v0, "android.media.action.IMAGE_CAPTURE"

    invoke-direct {p1, v0}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v0, "output"

    .line 564
    iget-object v1, p0, Lcom/etherealnymph/courseflow/MainActivity;->cameraOutput:Landroid/net/Uri;

    invoke-virtual {p1, v0, v1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Landroid/os/Parcelable;)Landroid/content/Intent;

    const/4 v0, 0x3

    .line 565
    invoke-virtual {p1, v0}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    const/16 v0, 0x6c

    .line 567
    invoke-virtual {p0, p1, v0}, Landroid/app/Activity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_58
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_58} :catch_59

    goto :goto_61

    :catch_59
    const/4 p1, 0x0

    .line 569
    iput-boolean p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->attachmentPickerActive:Z

    const-string p1, "\u6ca1\u6709\u53ef\u7528\u7684\u76f8\u673a\u5e94\u7528"

    .line 570
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    :goto_61
    return-void
.end method

.method public final exportNotes()V
    .registers 5

    .line 516
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.CREATE_DOCUMENT"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v1, "android.intent.category.OPENABLE"

    .line 517
    invoke-virtual {v0, v1}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "application/json"

    .line 518
    invoke-virtual {v0, v1}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    .line 519
    sget v1, Lcom/etherealnymph/courseflow/Dates;->$r8$clinit:I

    .line 151
    invoke-static {}, Ljava/time/ZoneId;->systemDefault()Ljava/time/ZoneId;

    move-result-object v1

    invoke-static {v1}, Ljava/time/LocalDate;->now(Ljava/time/ZoneId;)Ljava/time/LocalDate;

    move-result-object v1

    sget-object v2, Ljava/time/format/DateTimeFormatter;->BASIC_ISO_DATE:Ljava/time/format/DateTimeFormatter;

    invoke-virtual {v1, v2}, Ljava/time/LocalDate;->format(Ljava/time/format/DateTimeFormatter;)Ljava/lang/String;

    move-result-object v1

    .line 519
    new-instance v2, Ljava/lang/StringBuilder;

    const-string v3, "courseflow-\u7b14\u8bb0\u5f85\u529e-"

    invoke-direct {v2, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v1, ".json"

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    const-string v2, "android.intent.extra.TITLE"

    invoke-virtual {v0, v2, v1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    const/16 v1, 0x67

    .line 521
    :try_start_3b
    invoke-virtual {p0, v0, v1}, Landroid/app/Activity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_3e
    .catch Ljava/lang/Exception; {:try_start_3b .. :try_end_3e} :catch_3f

    goto :goto_48

    .line 523
    :catch_3f
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v1, "\u65e0\u6cd5\u5bfc\u51fa"

    const-string v2, "\u8fd9\u53f0\u8bbe\u5907\u6ca1\u6709\u53ef\u7528\u7684\u6587\u4ef6\u9009\u62e9\u5668\u3002"

    invoke-static {p0, v0, v1, v2}, Lcom/etherealnymph/courseflow/Sheet;->alert(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    :goto_48
    return-void
.end method

.method public final exportTimetable()V
    .registers 5

    .line 491
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.CREATE_DOCUMENT"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v1, "android.intent.category.OPENABLE"

    .line 492
    invoke-virtual {v0, v1}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "application/json"

    .line 493
    invoke-virtual {v0, v1}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    .line 494
    sget v1, Lcom/etherealnymph/courseflow/Dates;->$r8$clinit:I

    .line 151
    invoke-static {}, Ljava/time/ZoneId;->systemDefault()Ljava/time/ZoneId;

    move-result-object v1

    invoke-static {v1}, Ljava/time/LocalDate;->now(Ljava/time/ZoneId;)Ljava/time/LocalDate;

    move-result-object v1

    sget-object v2, Ljava/time/format/DateTimeFormatter;->BASIC_ISO_DATE:Ljava/time/format/DateTimeFormatter;

    invoke-virtual {v1, v2}, Ljava/time/LocalDate;->format(Ljava/time/format/DateTimeFormatter;)Ljava/lang/String;

    move-result-object v1

    .line 494
    new-instance v2, Ljava/lang/StringBuilder;

    const-string v3, "courseflow-\u8bfe\u8868-"

    invoke-direct {v2, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v1, ".json"

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    const-string v2, "android.intent.extra.TITLE"

    invoke-virtual {v0, v2, v1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    const/16 v1, 0x65

    .line 496
    :try_start_3b
    invoke-virtual {p0, v0, v1}, Landroid/app/Activity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_3e
    .catch Ljava/lang/Exception; {:try_start_3b .. :try_end_3e} :catch_3f

    goto :goto_48

    .line 498
    :catch_3f
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v1, "\u65e0\u6cd5\u5bfc\u51fa"

    const-string v2, "\u8fd9\u53f0\u8bbe\u5907\u6ca1\u6709\u53ef\u7528\u7684\u6587\u4ef6\u9009\u62e9\u5668\u3002"

    invoke-static {p0, v0, v1, v2}, Lcom/etherealnymph/courseflow/Sheet;->alert(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    :goto_48
    return-void
.end method

.method public final importBuiltInTodos()V
    .registers 6

    .line 607
    :try_start_0
    invoke-virtual {p0}, Landroid/content/Context;->getAssets()Landroid/content/res/AssetManager;

    move-result-object v0

    const-string v1, "todo-list-example.json"

    invoke-virtual {v0, v1}, Landroid/content/res/AssetManager;->open(Ljava/lang/String;)Ljava/io/InputStream;

    move-result-object v0
    :try_end_a
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_a} :catch_40

    .line 608
    :try_start_a
    new-instance v1, Ljava/io/ByteArrayOutputStream;

    invoke-direct {v1}, Ljava/io/ByteArrayOutputStream;-><init>()V

    const/16 v2, 0x1000

    new-array v2, v2, [B

    .line 611
    :goto_13
    invoke-virtual {v0, v2}, Ljava/io/InputStream;->read([B)I

    move-result v3

    const/4 v4, -0x1

    if-eq v3, v4, :cond_1f

    const/4 v4, 0x0

    invoke-virtual {v1, v2, v4, v3}, Ljava/io/ByteArrayOutputStream;->write([BII)V

    goto :goto_13

    .line 612
    :cond_1f
    sget-object v2, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {v2}, Ljava/nio/charset/Charset;->name()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/io/ByteArrayOutputStream;->toString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    .line 613
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Pickers;->todos(Ljava/lang/String;)Ljava/util/ArrayList;

    move-result-object v1

    invoke-direct {p0, v1}, Lcom/etherealnymph/courseflow/MainActivity;->confirmTodoImport(Ljava/util/ArrayList;)V
    :try_end_30
    .catchall {:try_start_a .. :try_end_30} :catchall_34

    .line 614
    :try_start_30
    invoke-virtual {v0}, Ljava/io/InputStream;->close()V
    :try_end_33
    .catch Ljava/lang/Exception; {:try_start_30 .. :try_end_33} :catch_40

    goto :goto_50

    :catchall_34
    move-exception v1

    if-eqz v0, :cond_3f

    .line 607
    :try_start_37
    invoke-virtual {v0}, Ljava/io/InputStream;->close()V
    :try_end_3a
    .catchall {:try_start_37 .. :try_end_3a} :catchall_3b

    goto :goto_3f

    :catchall_3b
    move-exception v0

    :try_start_3c
    invoke-virtual {v1, v0}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :cond_3f
    :goto_3f
    throw v1
    :try_end_40
    .catch Ljava/lang/Exception; {:try_start_3c .. :try_end_40} :catch_40

    :catch_40
    move-exception v0

    .line 615
    iget-object v1, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-virtual {v0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Ljava/lang/String;->valueOf(Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v0

    const-string v2, "\u5bfc\u5165\u5931\u8d25"

    invoke-static {p0, v1, v2, v0}, Lcom/etherealnymph/courseflow/Sheet;->alert(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    :goto_50
    return-void
.end method

.method public final importHolidays()V
    .registers 5

    .line 632
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.OPEN_DOCUMENT"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v1, "android.intent.category.OPENABLE"

    .line 633
    invoke-virtual {v0, v1}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "*/*"

    .line 634
    invoke-virtual {v0, v1}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "application/octet-stream"

    const-string v2, "application/json"

    const-string v3, "text/plain"

    .line 635
    filled-new-array {v2, v3, v1}, [Ljava/lang/String;

    move-result-object v1

    const-string v2, "android.intent.extra.MIME_TYPES"

    invoke-virtual {v0, v2, v1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;[Ljava/lang/String;)Landroid/content/Intent;

    const/16 v1, 0x69

    .line 638
    :try_start_22
    invoke-virtual {p0, v0, v1}, Landroid/app/Activity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_25
    .catch Ljava/lang/Exception; {:try_start_22 .. :try_end_25} :catch_26

    goto :goto_2f

    .line 640
    :catch_26
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v1, "\u65e0\u6cd5\u5bfc\u5165"

    const-string v2, "\u8fd9\u53f0\u8bbe\u5907\u6ca1\u6709\u53ef\u7528\u7684\u6587\u4ef6\u9009\u62e9\u5668\u3002"

    invoke-static {p0, v0, v1, v2}, Lcom/etherealnymph/courseflow/Sheet;->alert(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    :goto_2f
    return-void
.end method

.method public final importNotes()V
    .registers 5

    .line 528
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.OPEN_DOCUMENT"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v1, "android.intent.category.OPENABLE"

    .line 529
    invoke-virtual {v0, v1}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "*/*"

    .line 530
    invoke-virtual {v0, v1}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "application/octet-stream"

    const-string v2, "application/json"

    const-string v3, "text/plain"

    .line 531
    filled-new-array {v2, v3, v1}, [Ljava/lang/String;

    move-result-object v1

    const-string v2, "android.intent.extra.MIME_TYPES"

    invoke-virtual {v0, v2, v1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;[Ljava/lang/String;)Landroid/content/Intent;

    const/16 v1, 0x68

    .line 534
    :try_start_22
    invoke-virtual {p0, v0, v1}, Landroid/app/Activity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_25
    .catch Ljava/lang/Exception; {:try_start_22 .. :try_end_25} :catch_26

    goto :goto_2f

    .line 536
    :catch_26
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v1, "\u65e0\u6cd5\u5bfc\u5165"

    const-string v2, "\u8fd9\u53f0\u8bbe\u5907\u6ca1\u6709\u53ef\u7528\u7684\u6587\u4ef6\u9009\u62e9\u5668\u3002"

    invoke-static {p0, v0, v1, v2}, Lcom/etherealnymph/courseflow/Sheet;->alert(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    :goto_2f
    return-void
.end method

.method public final importTimetable()V
    .registers 5

    .line 503
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.OPEN_DOCUMENT"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v1, "android.intent.category.OPENABLE"

    .line 504
    invoke-virtual {v0, v1}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "*/*"

    .line 505
    invoke-virtual {v0, v1}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "application/octet-stream"

    const-string v2, "application/json"

    const-string v3, "text/plain"

    .line 506
    filled-new-array {v2, v3, v1}, [Ljava/lang/String;

    move-result-object v1

    const-string v2, "android.intent.extra.MIME_TYPES"

    invoke-virtual {v0, v2, v1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;[Ljava/lang/String;)Landroid/content/Intent;

    const/16 v1, 0x66

    .line 509
    :try_start_22
    invoke-virtual {p0, v0, v1}, Landroid/app/Activity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_25
    .catch Ljava/lang/Exception; {:try_start_22 .. :try_end_25} :catch_26

    goto :goto_2f

    .line 511
    :catch_26
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v1, "\u65e0\u6cd5\u5bfc\u5165"

    const-string v2, "\u8fd9\u53f0\u8bbe\u5907\u6ca1\u6709\u53ef\u7528\u7684\u6587\u4ef6\u9009\u62e9\u5668\u3002"

    invoke-static {p0, v0, v1, v2}, Lcom/etherealnymph/courseflow/Sheet;->alert(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    :goto_2f
    return-void
.end method

.method public final importTodoList()V
    .registers 5

    .line 594
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.OPEN_DOCUMENT"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v1, "android.intent.category.OPENABLE"

    .line 595
    invoke-virtual {v0, v1}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "*/*"

    .line 596
    invoke-virtual {v0, v1}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "application/octet-stream"

    const-string v2, "application/json"

    const-string v3, "text/plain"

    .line 597
    filled-new-array {v2, v3, v1}, [Ljava/lang/String;

    move-result-object v1

    const-string v2, "android.intent.extra.MIME_TYPES"

    invoke-virtual {v0, v2, v1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;[Ljava/lang/String;)Landroid/content/Intent;

    const/16 v1, 0x6a

    .line 600
    :try_start_22
    invoke-virtual {p0, v0, v1}, Landroid/app/Activity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_25
    .catch Ljava/lang/Exception; {:try_start_22 .. :try_end_25} :catch_26

    goto :goto_2f

    .line 602
    :catch_26
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v1, "\u65e0\u6cd5\u5bfc\u5165"

    const-string v2, "\u8fd9\u53f0\u8bbe\u5907\u6ca1\u6709\u53ef\u7528\u7684\u6587\u4ef6\u9009\u62e9\u5668\u3002"

    invoke-static {p0, v0, v1, v2}, Lcom/etherealnymph/courseflow/Sheet;->alert(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    :goto_2f
    return-void
.end method

.method public final isDark()Z
    .registers 1

    .line 412
    iget-boolean p0, p0, Lcom/etherealnymph/courseflow/MainActivity;->dark:Z

    return p0
.end method

.method public final loadSemesterTimetable()V
    .registers 8

    .line 645
    iget-object v1, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v2, "\u8f7d\u5165\u5185\u7f6e\u8bfe\u8868\uff1f"

    const-string v3, "\u5c06\u66ff\u6362\u5f53\u524d\u8bfe\u8868\u3002\u7b14\u8bb0\u3001\u5f85\u529e\u548c\u79c1\u5bc6\u7a7a\u95f4\u4f1a\u4fdd\u7559\u3002"

    const-string v4, "\u8f7d\u5165\u8bfe\u8868"

    const/4 v5, 0x0

    new-instance v6, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;

    const/4 v0, 0x1

    invoke-direct {v6, p0, v0}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/courseflow/MainActivity;I)V

    move-object v0, p0

    invoke-static/range {v0 .. v6}, Lcom/etherealnymph/courseflow/Sheet;->confirm(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    return-void
.end method

.method public final maybeAskNotifications(Z)V
    .registers 7

    .line 435
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x21

    if-ge v0, v1, :cond_7

    return-void

    :cond_7
    const-string v0, "android.permission.POST_NOTIFICATIONS"

    .line 436
    invoke-virtual {p0, v0}, Landroid/content/Context;->checkSelfPermission(Ljava/lang/String;)I

    move-result v1

    if-nez v1, :cond_10

    return-void

    :cond_10
    const-string v1, "courseflow"

    const/4 v2, 0x0

    .line 439
    invoke-virtual {p0, v1, v2}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object v3

    const-string v4, "notif_asked"

    invoke-interface {v3, v4, v2}, Landroid/content/SharedPreferences;->getBoolean(Ljava/lang/String;Z)Z

    move-result v3

    if-eqz v3, :cond_21

    if-eqz p1, :cond_3a

    .line 441
    :cond_21
    invoke-virtual {p0, v1, v2}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object p1

    invoke-interface {p1}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object p1

    const/4 v1, 0x1

    invoke-interface {p1, v4, v1}, Landroid/content/SharedPreferences$Editor;->putBoolean(Ljava/lang/String;Z)Landroid/content/SharedPreferences$Editor;

    move-result-object p1

    invoke-interface {p1}, Landroid/content/SharedPreferences$Editor;->apply()V

    .line 442
    filled-new-array {v0}, [Ljava/lang/String;

    move-result-object p1

    const/16 v0, 0x5a

    invoke-virtual {p0, p1, v0}, Landroid/app/Activity;->requestPermissions([Ljava/lang/String;I)V

    :cond_3a
    return-void
.end method

.method protected final onActivityResult(IILandroid/content/Intent;)V
    .registers 11

    .line 658
    invoke-super {p0, p1, p2, p3}, Landroid/app/Activity;->onActivityResult(IILandroid/content/Intent;)V

    const/4 v0, 0x1

    const/16 v1, 0x6c

    const/4 v2, 0x0

    const/16 v3, 0x6b

    if-eq p1, v3, :cond_14

    if-eq p1, v1, :cond_14

    const/16 v4, 0x6d

    if-ne p1, v4, :cond_12

    goto :goto_14

    :cond_12
    move v4, v2

    goto :goto_15

    :cond_14
    :goto_14
    move v4, v0

    :goto_15
    const/4 v5, -0x1

    const/4 v6, 0x0

    if-ne p2, v5, :cond_1a5

    if-nez p3, :cond_1f

    if-eq p1, v1, :cond_1f

    goto/16 :goto_1a5

    :cond_1f
    if-nez p3, :cond_23

    move-object p2, v6

    goto :goto_27

    .line 673
    :cond_23
    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object p2

    :goto_27
    if-ne p1, v1, :cond_2b

    .line 674
    iget-object p2, p0, Lcom/etherealnymph/courseflow/MainActivity;->cameraOutput:Landroid/net/Uri;

    :cond_2b
    if-nez p2, :cond_34

    if-eqz v4, :cond_33

    .line 677
    iput-boolean v2, p0, Lcom/etherealnymph/courseflow/MainActivity;->attachmentPickerActive:Z

    .line 678
    iput-object v6, p0, Lcom/etherealnymph/courseflow/MainActivity;->attachmentSink:Lcom/etherealnymph/courseflow/MainActivity$AttachmentSink;

    :cond_33
    return-void

    :cond_34
    const-string p3, "JSON \u683c\u5f0f\u6709\u8bef"

    if-eqz v4, :cond_72

    .line 684
    :try_start_38
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->attachmentSink:Lcom/etherealnymph/courseflow/MainActivity$AttachmentSink;

    if-eq p1, v3, :cond_44

    if-ne p1, v1, :cond_3f

    goto :goto_44

    .line 693
    :cond_3f
    invoke-static {p0, p2}, Lcom/etherealnymph/courseflow/Pickers;->fileShortcut(Landroid/content/Context;Landroid/net/Uri;)Lcom/etherealnymph/courseflow/Store$Attachment;

    move-result-object p1

    goto :goto_54

    .line 687
    :cond_44
    :goto_44
    invoke-static {p0, p2}, Lcom/etherealnymph/courseflow/Pickers;->copyImage(Landroid/content/Context;Landroid/net/Uri;)Lcom/etherealnymph/courseflow/Store$Attachment;

    move-result-object v3

    if-ne p1, v1, :cond_53

    .line 689
    invoke-virtual {p0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object p1

    invoke-virtual {p1, p2, v6, v6}, Landroid/content/ContentResolver;->delete(Landroid/net/Uri;Ljava/lang/String;[Ljava/lang/String;)I

    .line 690
    iput-object v6, p0, Lcom/etherealnymph/courseflow/MainActivity;->cameraOutput:Landroid/net/Uri;

    :cond_53
    move-object p1, v3

    .line 695
    :goto_54
    iput-boolean v2, p0, Lcom/etherealnymph/courseflow/MainActivity;->attachmentPickerActive:Z

    .line 696
    iput-object v6, p0, Lcom/etherealnymph/courseflow/MainActivity;->attachmentSink:Lcom/etherealnymph/courseflow/MainActivity$AttachmentSink;

    if-eqz v0, :cond_5f

    .line 697
    check-cast v0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;

    invoke-virtual {v0, p1}, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;->onAttachment(Lcom/etherealnymph/courseflow/Store$Attachment;)V
    :try_end_5f
    .catch Ljava/lang/IllegalArgumentException; {:try_start_38 .. :try_end_5f} :catch_6f
    .catch Lorg/json/JSONException; {:try_start_38 .. :try_end_5f} :catch_6c
    .catch Ljava/lang/Exception; {:try_start_38 .. :try_end_5f} :catch_69
    .catchall {:try_start_38 .. :try_end_5f} :catchall_66

    :cond_5f
    if-eqz v4, :cond_65

    .line 746
    iput-boolean v2, p0, Lcom/etherealnymph/courseflow/MainActivity;->attachmentPickerActive:Z

    .line 747
    iput-object v6, p0, Lcom/etherealnymph/courseflow/MainActivity;->attachmentSink:Lcom/etherealnymph/courseflow/MainActivity$AttachmentSink;

    :cond_65
    return-void

    :catchall_66
    move-exception p1

    goto/16 :goto_197

    :catch_69
    move-exception p1

    goto/16 :goto_153

    :catch_6c
    move-exception p1

    goto/16 :goto_165

    :catch_6f
    move-exception p1

    goto/16 :goto_182

    :cond_72
    const/16 v1, 0x65

    if-ne p1, v1, :cond_86

    .line 701
    :try_start_76
    iget-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->store:Lcom/etherealnymph/courseflow/Store;

    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Store;->timetableJson()Ljava/lang/String;

    move-result-object p1

    invoke-direct {p0, p2, p1}, Lcom/etherealnymph/courseflow/MainActivity;->writeUri(Landroid/net/Uri;Ljava/lang/String;)V

    const-string p1, "\u8bfe\u7a0b\u8868\u5df2\u5bfc\u51fa"

    .line 702
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto/16 :goto_19e

    :cond_86
    const/16 v1, 0x67

    if-ne p1, v1, :cond_9a

    .line 704
    iget-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->store:Lcom/etherealnymph/courseflow/Store;

    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Store;->notesJson()Ljava/lang/String;

    move-result-object p1

    invoke-direct {p0, p2, p1}, Lcom/etherealnymph/courseflow/MainActivity;->writeUri(Landroid/net/Uri;Ljava/lang/String;)V

    const-string p1, "\u7b14\u8bb0\u4e0e\u5f85\u529e\u5df2\u5bfc\u51fa"

    .line 705
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto/16 :goto_19e

    :cond_9a
    const/16 v1, 0x66

    if-ne p1, v1, :cond_d3

    .line 707
    invoke-direct {p0, p2}, Lcom/etherealnymph/courseflow/MainActivity;->readUri(Landroid/net/Uri;)Ljava/lang/String;

    move-result-object p1
    :try_end_a2
    .catch Ljava/lang/IllegalArgumentException; {:try_start_76 .. :try_end_a2} :catch_6f
    .catch Lorg/json/JSONException; {:try_start_76 .. :try_end_a2} :catch_6c
    .catch Ljava/lang/Exception; {:try_start_76 .. :try_end_a2} :catch_69
    .catchall {:try_start_76 .. :try_end_a2} :catchall_66

    :try_start_a2
    const-string p2, "\"timetable\""

    .line 709
    invoke-virtual {p1, p2}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result p2

    if-eqz p2, :cond_c1

    const-string p2, "\u661f\u671f\u4e00"

    .line 710
    invoke-virtual {p1, p2}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result p2

    if-nez p2, :cond_ba

    const-string p2, "\u8bfe\u7a0b\u4ee3\u7801"

    invoke-virtual {p1, p2}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result p2

    if-eqz p2, :cond_c1

    .line 711
    :cond_ba
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Pickers;->timetable(Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Vault;

    move-result-object p2

    iput-object p2, p0, Lcom/etherealnymph/courseflow/MainActivity;->pendingTimetable:Lcom/etherealnymph/courseflow/Store$Vault;

    goto :goto_ce

    .line 713
    :cond_c1
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Store;->parseTimetableText(Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Vault;

    move-result-object p2

    iput-object p2, p0, Lcom/etherealnymph/courseflow/MainActivity;->pendingTimetable:Lcom/etherealnymph/courseflow/Store$Vault;
    :try_end_c7
    .catch Ljava/lang/Exception; {:try_start_a2 .. :try_end_c7} :catch_c8
    .catchall {:try_start_a2 .. :try_end_c7} :catchall_66

    goto :goto_ce

    .line 716
    :catch_c8
    :try_start_c8
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Pickers;->timetable(Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Vault;

    move-result-object p1

    iput-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->pendingTimetable:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 718
    :goto_ce
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/MainActivity;->confirmTimetableImport()V

    goto/16 :goto_19e

    :cond_d3
    const/16 v1, 0x68

    if-ne p1, v1, :cond_e6

    .line 720
    invoke-direct {p0, p2}, Lcom/etherealnymph/courseflow/MainActivity;->readUri(Landroid/net/Uri;)Ljava/lang/String;

    move-result-object p1

    .line 721
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Store;->parseNotesText(Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Vault;

    move-result-object p1

    iput-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->pendingNotes:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 722
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/MainActivity;->confirmNotesImport()V

    goto/16 :goto_19e

    :cond_e6
    const/16 v1, 0x69

    if-ne p1, v1, :cond_143

    .line 724
    invoke-direct {p0, p2}, Lcom/etherealnymph/courseflow/MainActivity;->readUri(Landroid/net/Uri;)Ljava/lang/String;

    move-result-object p1

    .line 725
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Store;->parseHolidayText(Ljava/lang/String;)Ljava/util/ArrayList;

    move-result-object p1

    .line 726
    invoke-virtual {p1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object p2

    :goto_f6
    invoke-interface {p2}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_11a

    invoke-interface {p2}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$Holiday;

    .line 727
    iget-object v3, p0, Lcom/etherealnymph/courseflow/MainActivity;->store:Lcom/etherealnymph/courseflow/Store;

    iget-object v3, v3, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v3, v3, Lcom/etherealnymph/courseflow/Store$Data;->holidays:Ljava/util/ArrayList;

    new-instance v5, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda11;

    invoke-direct {v5, v0, v1}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda11;-><init>(ILjava/lang/Object;)V

    invoke-virtual {v3, v5}, Ljava/util/ArrayList;->removeIf(Ljava/util/function/Predicate;)Z

    .line 728
    iget-object v3, p0, Lcom/etherealnymph/courseflow/MainActivity;->store:Lcom/etherealnymph/courseflow/Store;

    iget-object v3, v3, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v3, v3, Lcom/etherealnymph/courseflow/Store$Data;->holidays:Ljava/util/ArrayList;

    invoke-virtual {v3, v1}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_f6

    .line 730
    :cond_11a
    iget-object p2, p0, Lcom/etherealnymph/courseflow/MainActivity;->store:Lcom/etherealnymph/courseflow/Store;

    invoke-virtual {p2}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 731
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->scheduleAll(Landroid/content/Context;)V

    .line 732
    invoke-virtual {p1}, Ljava/util/ArrayList;->size()I

    move-result p1

    new-instance p2, Ljava/lang/StringBuilder;

    invoke-direct {p2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v0, "\u5df2\u5bfc\u5165 "

    invoke-virtual {p2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p2, p1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string p1, " \u4e2a\u8282\u5047\u65e5 / \u8c03\u4f11\u65e5"

    invoke-virtual {p2, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    .line 733
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    goto :goto_19e

    :cond_143
    const/16 v0, 0x6a

    if-ne p1, v0, :cond_19e

    .line 735
    invoke-direct {p0, p2}, Lcom/etherealnymph/courseflow/MainActivity;->readUri(Landroid/net/Uri;)Ljava/lang/String;

    move-result-object p1

    .line 736
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Pickers;->todos(Ljava/lang/String;)Ljava/util/ArrayList;

    move-result-object p1

    invoke-direct {p0, p1}, Lcom/etherealnymph/courseflow/MainActivity;->confirmTodoImport(Ljava/util/ArrayList;)V
    :try_end_152
    .catch Ljava/lang/IllegalArgumentException; {:try_start_c8 .. :try_end_152} :catch_6f
    .catch Lorg/json/JSONException; {:try_start_c8 .. :try_end_152} :catch_6c
    .catch Ljava/lang/Exception; {:try_start_c8 .. :try_end_152} :catch_69
    .catchall {:try_start_c8 .. :try_end_152} :catchall_66

    goto :goto_19e

    .line 743
    :goto_153
    :try_start_153
    iget-object p2, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string p3, "\u64cd\u4f5c\u5931\u8d25"

    invoke-virtual {p1}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object p1

    invoke-static {p1}, Ljava/lang/String;->valueOf(Ljava/lang/Object;)Ljava/lang/String;

    move-result-object p1

    invoke-static {p0, p2, p3, p1}, Lcom/etherealnymph/courseflow/Sheet;->alert(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    if-eqz v4, :cond_1a4

    goto :goto_1a0

    .line 741
    :goto_165
    iget-object p2, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-virtual {p1}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object p1

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "\u65e0\u6cd5\u89e3\u6790\u8fd9\u4e2a\u6587\u4ef6\uff0c\u8bf7\u786e\u8ba4\u5b83\u662f\u6709\u6548\u7684 JSON\u3002\n\n"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-static {p0, p2, p3, p1}, Lcom/etherealnymph/courseflow/Sheet;->alert(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    if-eqz v4, :cond_1a4

    goto :goto_1a0

    .line 739
    :goto_182
    iget-object p2, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-virtual {p1}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v0

    if-nez v0, :cond_18d

    const-string p1, "\u65e0\u6cd5\u89e3\u6790\u8fd9\u4e2a\u6587\u4ef6\u3002"

    goto :goto_191

    :cond_18d
    invoke-virtual {p1}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object p1

    :goto_191
    invoke-static {p0, p2, p3, p1}, Lcom/etherealnymph/courseflow/Sheet;->alert(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V
    :try_end_194
    .catchall {:try_start_153 .. :try_end_194} :catchall_66

    if-eqz v4, :cond_1a4

    goto :goto_1a0

    :goto_197
    if-eqz v4, :cond_19d

    .line 746
    iput-boolean v2, p0, Lcom/etherealnymph/courseflow/MainActivity;->attachmentPickerActive:Z

    .line 747
    iput-object v6, p0, Lcom/etherealnymph/courseflow/MainActivity;->attachmentSink:Lcom/etherealnymph/courseflow/MainActivity$AttachmentSink;

    .line 749
    :cond_19d
    throw p1

    :cond_19e
    :goto_19e
    if-eqz v4, :cond_1a4

    .line 746
    :goto_1a0
    iput-boolean v2, p0, Lcom/etherealnymph/courseflow/MainActivity;->attachmentPickerActive:Z

    .line 747
    iput-object v6, p0, Lcom/etherealnymph/courseflow/MainActivity;->attachmentSink:Lcom/etherealnymph/courseflow/MainActivity$AttachmentSink;

    :cond_1a4
    return-void

    :cond_1a5
    :goto_1a5
    if-eqz v4, :cond_1bc

    .line 664
    iput-boolean v2, p0, Lcom/etherealnymph/courseflow/MainActivity;->attachmentPickerActive:Z

    .line 665
    iput-object v6, p0, Lcom/etherealnymph/courseflow/MainActivity;->attachmentSink:Lcom/etherealnymph/courseflow/MainActivity$AttachmentSink;

    if-ne p1, v1, :cond_1bc

    .line 666
    iget-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->cameraOutput:Landroid/net/Uri;

    if-eqz p1, :cond_1bc

    .line 667
    invoke-virtual {p0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object p1

    iget-object p2, p0, Lcom/etherealnymph/courseflow/MainActivity;->cameraOutput:Landroid/net/Uri;

    invoke-virtual {p1, p2, v6, v6}, Landroid/content/ContentResolver;->delete(Landroid/net/Uri;Ljava/lang/String;[Ljava/lang/String;)I

    .line 668
    iput-object v6, p0, Lcom/etherealnymph/courseflow/MainActivity;->cameraOutput:Landroid/net/Uri;

    :cond_1bc
    return-void
.end method

.method public final onBackPressed()V
    .registers 3

    .line 886
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->screen:Lcom/etherealnymph/courseflow/MainActivity$Screen;

    if-eqz v0, :cond_b

    invoke-interface {v0}, Lcom/etherealnymph/courseflow/MainActivity$Screen;->onBack()Z

    move-result v0

    if-eqz v0, :cond_b

    return-void

    .line 887
    :cond_b
    iget v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->tab:I

    if-eqz v0, :cond_15

    const/4 v0, 0x0

    const/4 v1, 0x1

    .line 888
    invoke-virtual {p0, v0, v1}, Lcom/etherealnymph/courseflow/MainActivity;->showTab(IZ)V

    goto :goto_18

    .line 890
    :cond_15
    invoke-super {p0}, Landroid/app/Activity;->onBackPressed()V

    :goto_18
    return-void
.end method

.method protected final onCreate(Landroid/os/Bundle;)V
    .registers 18

    move-object/from16 v0, p0

    move-object/from16 v1, p1

    .line 106
    invoke-super/range {p0 .. p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V

    .line 107
    invoke-static/range {p0 .. p0}, Lcom/etherealnymph/courseflow/Store;->get(Landroid/content/Context;)Lcom/etherealnymph/courseflow/Store;

    move-result-object v2

    iput-object v2, v0, Lcom/etherealnymph/courseflow/MainActivity;->store:Lcom/etherealnymph/courseflow/Store;

    .line 108
    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store$Data;->theme:Ljava/lang/String;

    const-string v3, "dark"

    .line 193
    invoke-virtual {v3, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    const/4 v4, 0x1

    const/4 v5, 0x0

    if-eqz v3, :cond_1c

    goto :goto_35

    :cond_1c
    const-string v3, "light"

    .line 194
    invoke-virtual {v3, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_25

    goto :goto_37

    .line 195
    :cond_25
    invoke-virtual/range {p0 .. p0}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;

    move-result-object v2

    invoke-virtual {v2}, Landroid/content/res/Resources;->getConfiguration()Landroid/content/res/Configuration;

    move-result-object v2

    iget v2, v2, Landroid/content/res/Configuration;->uiMode:I

    and-int/lit8 v2, v2, 0x30

    const/16 v3, 0x20

    if-ne v2, v3, :cond_37

    :goto_35
    move v2, v4

    goto :goto_38

    :cond_37
    :goto_37
    move v2, v5

    .line 108
    :goto_38
    iput-boolean v2, v0, Lcom/etherealnymph/courseflow/MainActivity;->dark:Z

    .line 109
    new-instance v3, Lcom/etherealnymph/courseflow/Palette;

    invoke-direct {v3, v2}, Lcom/etherealnymph/courseflow/Palette;-><init>(Z)V

    iput-object v3, v0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    .line 201
    invoke-virtual/range {p0 .. p0}, Landroid/app/Activity;->getWindow()Landroid/view/Window;

    move-result-object v2

    .line 202
    invoke-virtual {v2, v5}, Landroid/view/Window;->setStatusBarColor(I)V

    .line 203
    invoke-virtual {v2, v5}, Landroid/view/Window;->setNavigationBarColor(I)V

    .line 204
    sget v3, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v6, 0x700

    const/16 v7, 0x1e

    if-lt v3, v7, :cond_57

    .line 205
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui$$ExternalSyntheticApiModelOutline0;->m(Landroid/view/Window;)V

    goto :goto_5e

    .line 207
    :cond_57
    invoke-virtual {v2}, Landroid/view/Window;->getDecorView()Landroid/view/View;

    move-result-object v8

    invoke-virtual {v8, v6}, Landroid/view/View;->setSystemUiVisibility(I)V

    :goto_5e
    const/high16 v8, -0x80000000

    .line 212
    invoke-virtual {v2, v8}, Landroid/view/Window;->addFlags(I)V

    .line 216
    new-instance v2, Landroid/widget/FrameLayout;

    invoke-direct {v2, v0}, Landroid/widget/FrameLayout;-><init>(Landroid/content/Context;)V

    .line 217
    iget-object v8, v0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v8, v8, Lcom/etherealnymph/courseflow/Palette;->bg:I

    invoke-virtual {v2, v8}, Landroid/view/View;->setBackgroundColor(I)V

    .line 218
    new-instance v8, Lcom/etherealnymph/courseflow/BackdropView;

    iget-object v9, v0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-direct {v8, v0, v9}, Lcom/etherealnymph/courseflow/BackdropView;-><init>(Landroid/content/Context;Lcom/etherealnymph/courseflow/Palette;)V

    new-instance v9, Landroid/widget/FrameLayout$LayoutParams;

    const/4 v10, -0x1

    invoke-direct {v9, v10, v10}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v2, v8, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 221
    new-instance v8, Landroid/widget/LinearLayout;

    invoke-direct {v8, v0}, Landroid/widget/LinearLayout;-><init>(Landroid/content/Context;)V

    iput-object v8, v0, Lcom/etherealnymph/courseflow/MainActivity;->stack:Landroid/widget/LinearLayout;

    .line 222
    invoke-virtual {v8, v4}, Landroid/widget/LinearLayout;->setOrientation(I)V

    .line 223
    iget-object v8, v0, Lcom/etherealnymph/courseflow/MainActivity;->stack:Landroid/widget/LinearLayout;

    new-instance v9, Landroid/widget/FrameLayout$LayoutParams;

    invoke-direct {v9, v10, v10}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v2, v8, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 226
    iget-object v8, v0, Lcom/etherealnymph/courseflow/MainActivity;->stack:Landroid/widget/LinearLayout;

    invoke-static {v8}, Lcom/etherealnymph/courseflow/Pickers;->fit(Landroid/widget/LinearLayout;)V

    .line 227
    new-instance v8, Landroid/widget/FrameLayout;

    invoke-direct {v8, v0}, Landroid/widget/FrameLayout;-><init>(Landroid/content/Context;)V

    iput-object v8, v0, Lcom/etherealnymph/courseflow/MainActivity;->contentFrame:Landroid/widget/FrameLayout;

    .line 228
    invoke-virtual {v8, v5}, Landroid/view/ViewGroup;->setClipChildren(Z)V

    .line 229
    iget-object v8, v0, Lcom/etherealnymph/courseflow/MainActivity;->stack:Landroid/widget/LinearLayout;

    iget-object v9, v0, Lcom/etherealnymph/courseflow/MainActivity;->contentFrame:Landroid/widget/FrameLayout;

    new-instance v11, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v12, 0x3f800000    # 1.0f

    invoke-direct {v11, v10, v5, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v8, v9, v11}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 232
    new-instance v8, Landroid/widget/FrameLayout;

    invoke-direct {v8, v0}, Landroid/widget/FrameLayout;-><init>(Landroid/content/Context;)V

    iput-object v8, v0, Lcom/etherealnymph/courseflow/MainActivity;->navHost:Landroid/widget/FrameLayout;

    .line 233
    invoke-virtual {v8, v5}, Landroid/view/ViewGroup;->setClipChildren(Z)V

    .line 234
    iget-object v8, v0, Lcom/etherealnymph/courseflow/MainActivity;->navHost:Landroid/widget/FrameLayout;

    const/high16 v9, 0x41400000    # 12.0f

    invoke-static {v0, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    const/high16 v13, 0x40a00000    # 5.0f

    invoke-static {v0, v13}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-static {v0, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    const/high16 v6, 0x41300000    # 11.0f

    invoke-static {v0, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-virtual {v8, v11, v14, v15, v6}, Landroid/view/View;->setPadding(IIII)V

    .line 235
    iget-object v6, v0, Lcom/etherealnymph/courseflow/MainActivity;->stack:Landroid/widget/LinearLayout;

    iget-object v8, v0, Lcom/etherealnymph/courseflow/MainActivity;->navHost:Landroid/widget/FrameLayout;

    new-instance v11, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v14, -0x2

    invoke-direct {v11, v10, v14}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v6, v8, v11}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 238
    new-instance v6, Landroid/widget/LinearLayout;

    invoke-direct {v6, v0}, Landroid/widget/LinearLayout;-><init>(Landroid/content/Context;)V

    iput-object v6, v0, Lcom/etherealnymph/courseflow/MainActivity;->navBar:Landroid/widget/LinearLayout;

    .line 239
    invoke-virtual {v6, v5}, Landroid/widget/LinearLayout;->setOrientation(I)V

    .line 240
    iget-object v6, v0, Lcom/etherealnymph/courseflow/MainActivity;->navBar:Landroid/widget/LinearLayout;

    const/16 v8, 0x11

    invoke-virtual {v6, v8}, Landroid/widget/LinearLayout;->setGravity(I)V

    .line 241
    iget-object v6, v0, Lcom/etherealnymph/courseflow/MainActivity;->navBar:Landroid/widget/LinearLayout;

    invoke-static {v0, v13}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-static {v0, v13}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    invoke-static {v0, v13}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-static {v0, v13}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v13

    invoke-virtual {v6, v8, v11, v14, v13}, Landroid/view/View;->setPadding(IIII)V

    .line 242
    iget-object v6, v0, Lcom/etherealnymph/courseflow/MainActivity;->navBar:Landroid/widget/LinearLayout;

    iget-object v8, v0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v11, v8, Lcom/etherealnymph/courseflow/Palette;->surface:I

    iget v8, v8, Lcom/etherealnymph/courseflow/Palette;->line:I

    const/high16 v13, 0x41c00000    # 24.0f

    invoke-static {v0, v11, v8, v12, v13}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v8

    invoke-virtual {v6, v8}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 243
    iget-object v6, v0, Lcom/etherealnymph/courseflow/MainActivity;->navBar:Landroid/widget/LinearLayout;

    invoke-static {v0, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    int-to-float v8, v8

    invoke-virtual {v6, v8}, Landroid/view/View;->setElevation(F)V

    .line 244
    iget-object v6, v0, Lcom/etherealnymph/courseflow/MainActivity;->navHost:Landroid/widget/FrameLayout;

    iget-object v8, v0, Lcom/etherealnymph/courseflow/MainActivity;->navBar:Landroid/widget/LinearLayout;

    new-instance v9, Landroid/widget/FrameLayout$LayoutParams;

    const/high16 v11, 0x42780000    # 62.0f

    .line 245
    invoke-static {v0, v11}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v11

    invoke-direct {v9, v10, v11}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    .line 244
    invoke-virtual {v6, v8, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 288
    iget-object v6, v0, Lcom/etherealnymph/courseflow/MainActivity;->navItems:Ljava/util/ArrayList;

    invoke-virtual {v6}, Ljava/util/ArrayList;->clear()V

    .line 289
    iget-object v6, v0, Lcom/etherealnymph/courseflow/MainActivity;->navBar:Landroid/widget/LinearLayout;

    invoke-virtual {v6}, Landroid/view/ViewGroup;->removeAllViews()V

    const v6, 0x7f030006

    const-string v8, "\u8bfe\u8868"

    .line 290
    invoke-direct {v0, v5, v6, v8}, Lcom/etherealnymph/courseflow/MainActivity;->addNav(IILjava/lang/String;)V

    const v6, 0x7f030003

    const-string v8, "\u65e5\u7a0b"

    .line 291
    invoke-direct {v0, v4, v6, v8}, Lcom/etherealnymph/courseflow/MainActivity;->addNav(IILjava/lang/String;)V

    const/4 v4, 0x2

    const v6, 0x7f030016

    const-string v8, "\u7b14\u8bb0"

    .line 292
    invoke-direct {v0, v4, v6, v8}, Lcom/etherealnymph/courseflow/MainActivity;->addNav(IILjava/lang/String;)V

    const/4 v6, 0x3

    const v8, 0x7f030021

    const-string v9, "\u5f85\u529e"

    .line 293
    invoke-direct {v0, v6, v8, v9}, Lcom/etherealnymph/courseflow/MainActivity;->addNav(IILjava/lang/String;)V

    const/4 v8, 0x4

    const v9, 0x7f030004

    const-string v10, "\u95f9\u949f"

    .line 294
    invoke-direct {v0, v8, v9, v10}, Lcom/etherealnymph/courseflow/MainActivity;->addNav(IILjava/lang/String;)V

    const v9, 0x7f030013

    const-string v10, "\u5f55\u97f3"

    const/4 v11, 0x5

    .line 295
    invoke-direct {v0, v11, v9, v10}, Lcom/etherealnymph/courseflow/MainActivity;->addNav(IILjava/lang/String;)V

    const v9, 0x7f03001c

    const-string v10, "\u8bbe\u7f6e"

    const/4 v11, 0x6

    .line 296
    invoke-direct {v0, v11, v9, v10}, Lcom/etherealnymph/courseflow/MainActivity;->addNav(IILjava/lang/String;)V

    .line 248
    new-instance v9, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda7;

    invoke-direct {v9, v0}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda7;-><init>(Lcom/etherealnymph/courseflow/MainActivity;)V

    invoke-virtual {v2, v9}, Landroid/view/View;->setOnApplyWindowInsetsListener(Landroid/view/View$OnApplyWindowInsetsListener;)V

    .line 284
    invoke-virtual {v0, v2}, Landroid/app/Activity;->setContentView(Landroid/view/View;)V

    if-eqz v1, :cond_1b3

    const-string v2, "tab"

    .line 113
    invoke-virtual {v1, v2, v5}, Landroid/os/BaseBundle;->getInt(Ljava/lang/String;I)I

    move-result v2

    iput v2, v0, Lcom/etherealnymph/courseflow/MainActivity;->tab:I

    const-string v2, "schedule_week"

    .line 114
    invoke-virtual {v1, v2, v5}, Landroid/os/BaseBundle;->getInt(Ljava/lang/String;I)I

    move-result v2

    iput v2, v0, Lcom/etherealnymph/courseflow/MainActivity;->scheduleWeekOffset:I

    const-string v2, "agenda_week"

    .line 115
    invoke-virtual {v1, v2, v5}, Landroid/os/BaseBundle;->getInt(Ljava/lang/String;I)I

    move-result v2

    iput v2, v0, Lcom/etherealnymph/courseflow/MainActivity;->agendaWeekOffset:I

    const-string v2, "agenda_week_mode"

    .line 116
    invoke-virtual {v1, v2, v5}, Landroid/os/BaseBundle;->getBoolean(Ljava/lang/String;Z)Z

    move-result v2

    iput-boolean v2, v0, Lcom/etherealnymph/courseflow/MainActivity;->agendaWeekMode:Z

    const-string v2, "agenda_date"

    .line 117
    iget-object v9, v0, Lcom/etherealnymph/courseflow/MainActivity;->agendaSelectedDate:Ljava/lang/String;

    invoke-virtual {v1, v2, v9}, Landroid/os/BaseBundle;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    iput-object v1, v0, Lcom/etherealnymph/courseflow/MainActivity;->agendaSelectedDate:Ljava/lang/String;

    .line 119
    :cond_1b3
    invoke-virtual/range {p0 .. p0}, Landroid/app/Activity;->getIntent()Landroid/content/Intent;

    move-result-object v1

    if-nez v1, :cond_1bb

    const/4 v1, 0x0

    goto :goto_1c5

    :cond_1bb
    invoke-virtual/range {p0 .. p0}, Landroid/app/Activity;->getIntent()Landroid/content/Intent;

    move-result-object v1

    const-string v2, "open_tab"

    invoke-virtual {v1, v2}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    :goto_1c5
    const-string v2, "todos"

    .line 120
    invoke-virtual {v2, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_1d0

    iput v6, v0, Lcom/etherealnymph/courseflow/MainActivity;->tab:I

    goto :goto_1e5

    :cond_1d0
    const-string v2, "notes"

    .line 121
    invoke-virtual {v2, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_1db

    iput v4, v0, Lcom/etherealnymph/courseflow/MainActivity;->tab:I

    goto :goto_1e5

    :cond_1db
    const-string v2, "alarm"

    .line 122
    invoke-virtual {v2, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_1e5

    iput v8, v0, Lcom/etherealnymph/courseflow/MainActivity;->tab:I

    .line 123
    :cond_1e5
    :goto_1e5
    iget v1, v0, Lcom/etherealnymph/courseflow/MainActivity;->tab:I

    invoke-virtual {v0, v1, v5}, Lcom/etherealnymph/courseflow/MainActivity;->showTab(IZ)V

    .line 124
    iget-object v1, v0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    .line 413
    invoke-virtual/range {p0 .. p0}, Landroid/app/Activity;->getWindow()Landroid/view/Window;

    move-result-object v2

    .line 414
    invoke-virtual {v2, v5}, Landroid/view/Window;->setStatusBarColor(I)V

    .line 415
    invoke-virtual {v2, v5}, Landroid/view/Window;->setNavigationBarColor(I)V

    .line 417
    invoke-virtual {v2, v5}, Landroid/view/Window;->setStatusBarContrastEnforced(Z)V

    .line 418
    invoke-virtual {v2, v5}, Landroid/view/Window;->setNavigationBarContrastEnforced(Z)V

    if-lt v3, v7, :cond_210

    .line 421
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui$$ExternalSyntheticApiModelOutline0;->m(Landroid/view/Window;)Landroid/view/WindowInsetsController;

    move-result-object v2

    if-eqz v2, :cond_220

    .line 425
    iget-boolean v1, v1, Lcom/etherealnymph/courseflow/Palette;->dark:Z

    if-eqz v1, :cond_20a

    move v1, v5

    goto :goto_20c

    :cond_20a
    const/16 v1, 0x18

    :goto_20c
    invoke-static {v2, v1}, Lcom/etherealnymph/courseflow/Ui$$ExternalSyntheticApiModelOutline0;->m(Landroid/view/WindowInsetsController;I)V

    goto :goto_220

    .line 431
    :cond_210
    iget-boolean v1, v1, Lcom/etherealnymph/courseflow/Palette;->dark:Z

    if-nez v1, :cond_217

    const/16 v6, 0x2710

    goto :goto_219

    :cond_217
    const/16 v6, 0x700

    .line 435
    :goto_219
    invoke-virtual {v2}, Landroid/view/Window;->getDecorView()Landroid/view/View;

    move-result-object v1

    invoke-virtual {v1, v6}, Landroid/view/View;->setSystemUiVisibility(I)V

    :cond_220
    :goto_220
    const-string v1, "courseflow"

    .line 125
    invoke-virtual {v0, v1, v5}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object v1

    const-string v2, "intro_done"

    invoke-interface {v1, v2, v5}, Landroid/content/SharedPreferences;->getBoolean(Ljava/lang/String;Z)Z

    move-result v1

    if-nez v1, :cond_240

    .line 126
    invoke-virtual/range {p0 .. p0}, Landroid/app/Activity;->getWindow()Landroid/view/Window;

    move-result-object v1

    invoke-virtual {v1}, Landroid/view/Window;->getDecorView()Landroid/view/View;

    move-result-object v1

    new-instance v2, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;

    invoke-direct {v2, v0, v5}, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/courseflow/MainActivity;I)V

    const-wide/16 v3, 0x1a4

    invoke-virtual {v1, v2, v3, v4}, Landroid/view/View;->postDelayed(Ljava/lang/Runnable;J)Z

    :cond_240
    return-void
.end method

.method protected final onNewIntent(Landroid/content/Intent;)V
    .registers 4

    .line 896
    invoke-super {p0, p1}, Landroid/app/Activity;->onNewIntent(Landroid/content/Intent;)V

    .line 897
    invoke-virtual {p0, p1}, Landroid/app/Activity;->setIntent(Landroid/content/Intent;)V

    if-nez p1, :cond_a

    const/4 p1, 0x0

    goto :goto_10

    :cond_a
    const-string v0, "open_tab"

    .line 898
    invoke-virtual {p1, v0}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    :goto_10
    const-string v0, "todos"

    .line 899
    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    const/4 v1, 0x1

    if-eqz v0, :cond_1e

    const/4 p1, 0x3

    invoke-virtual {p0, p1, v1}, Lcom/etherealnymph/courseflow/MainActivity;->showTab(IZ)V

    goto :goto_37

    :cond_1e
    const-string v0, "notes"

    .line 900
    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_2b

    const/4 p1, 0x2

    invoke-virtual {p0, p1, v1}, Lcom/etherealnymph/courseflow/MainActivity;->showTab(IZ)V

    goto :goto_37

    :cond_2b
    const-string v0, "alarm"

    .line 901
    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    if-eqz p1, :cond_37

    const/4 p1, 0x4

    invoke-virtual {p0, p1, v1}, Lcom/etherealnymph/courseflow/MainActivity;->showTab(IZ)V

    :cond_37
    :goto_37
    return-void
.end method

.method public final onRequestPermissionsResult(I[Ljava/lang/String;[I)V
    .registers 5

    .line 863
    invoke-super {p0, p1, p2, p3}, Landroid/app/Activity;->onRequestPermissionsResult(I[Ljava/lang/String;[I)V

    const/16 p2, 0x5b

    const/4 v0, 0x0

    if-ne p1, p2, :cond_25

    .line 865
    array-length p1, p3

    if-lez p1, :cond_10

    aget p1, p3, v0

    if-nez p1, :cond_10

    const/4 v0, 0x1

    :cond_10
    if-eqz v0, :cond_1a

    .line 867
    iget-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->pendingRecordAction:Ljava/lang/Runnable;

    if-eqz p1, :cond_1a

    invoke-interface {p1}, Ljava/lang/Runnable;->run()V

    goto :goto_21

    :cond_1a
    if-nez v0, :cond_21

    const-string p1, "\u672a\u83b7\u5f97\u9ea6\u514b\u98ce\u6743\u9650\uff0c\u65e0\u6cd5\u5f55\u97f3"

    .line 868
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    :cond_21
    :goto_21
    const/4 p1, 0x0

    .line 869
    iput-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->pendingRecordAction:Ljava/lang/Runnable;

    return-void

    :cond_25
    const/16 p2, 0x5a

    if-ne p1, p2, :cond_4f

    .line 873
    array-length p1, p3

    if-lez p1, :cond_39

    aget p1, p3, v0

    if-nez p1, :cond_39

    const-string p1, "\u901a\u77e5\u5df2\u5f00\u542f"

    .line 874
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    .line 875
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->rescheduleAll(Landroid/content/Context;)V

    goto :goto_3e

    :cond_39
    const-string p1, "\u672a\u5f00\u542f\u901a\u77e5\uff0c\u5f85\u529e\u4ecd\u4f1a\u4fdd\u5b58\u4f46\u4e0d\u4f1a\u5f39\u7a97\u63d0\u9192"

    .line 877
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    .line 879
    :goto_3e
    iget p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->tab:I

    const/4 p2, 0x3

    if-eq p1, p2, :cond_4c

    const/4 p2, 0x4

    if-eq p1, p2, :cond_4c

    const/4 p2, 0x5

    if-eq p1, p2, :cond_4c

    const/4 p2, 0x6

    if-ne p1, p2, :cond_4f

    .line 880
    :cond_4c
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    :cond_4f
    return-void
.end method

.method protected final onResume()V
    .registers 3

    .line 906
    invoke-super {p0}, Landroid/app/Activity;->onResume()V

    .line 907
    invoke-virtual {p0}, Landroid/app/Activity;->getApplication()Landroid/app/Application;

    move-result-object v0

    check-cast v0, Lcom/etherealnymph/courseflow/App;

    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/App;->onReturnToApp()V

    .line 908
    iget v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->tab:I

    const/4 v1, 0x2

    if-ne v0, v1, :cond_18

    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->notesScreen:Lcom/etherealnymph/courseflow/NotesScreen;

    if-eqz v0, :cond_18

    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/NotesScreen;->onActivityResume()V

    .line 909
    :cond_18
    iget v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->tab:I

    const/4 v1, 0x6

    if-ne v0, v1, :cond_25

    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->screen:Lcom/etherealnymph/courseflow/MainActivity$Screen;

    if-eqz v0, :cond_25

    const/4 v0, 0x0

    invoke-virtual {p0, v1, v0}, Lcom/etherealnymph/courseflow/MainActivity;->showTab(IZ)V

    :cond_25
    return-void
.end method

.method protected final onSaveInstanceState(Landroid/os/Bundle;)V
    .registers 4

    .line 184
    invoke-super {p0, p1}, Landroid/app/Activity;->onSaveInstanceState(Landroid/os/Bundle;)V

    const-string v0, "tab"

    .line 185
    iget v1, p0, Lcom/etherealnymph/courseflow/MainActivity;->tab:I

    invoke-virtual {p1, v0, v1}, Landroid/os/BaseBundle;->putInt(Ljava/lang/String;I)V

    const-string v0, "schedule_week"

    .line 186
    iget v1, p0, Lcom/etherealnymph/courseflow/MainActivity;->scheduleWeekOffset:I

    invoke-virtual {p1, v0, v1}, Landroid/os/BaseBundle;->putInt(Ljava/lang/String;I)V

    const-string v0, "agenda_week"

    .line 187
    iget v1, p0, Lcom/etherealnymph/courseflow/MainActivity;->agendaWeekOffset:I

    invoke-virtual {p1, v0, v1}, Landroid/os/BaseBundle;->putInt(Ljava/lang/String;I)V

    const-string v0, "agenda_week_mode"

    .line 188
    iget-boolean v1, p0, Lcom/etherealnymph/courseflow/MainActivity;->agendaWeekMode:Z

    invoke-virtual {p1, v0, v1}, Landroid/os/BaseBundle;->putBoolean(Ljava/lang/String;Z)V

    const-string v0, "agenda_date"

    .line 189
    iget-object p0, p0, Lcom/etherealnymph/courseflow/MainActivity;->agendaSelectedDate:Ljava/lang/String;

    invoke-virtual {p1, v0, p0}, Landroid/os/BaseBundle;->putString(Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method protected final onStop()V
    .registers 2

    .line 914
    invoke-super {p0}, Landroid/app/Activity;->onStop()V

    .line 915
    iget-boolean v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->attachmentPickerActive:Z

    if-nez v0, :cond_e

    iget-object p0, p0, Lcom/etherealnymph/courseflow/MainActivity;->notesScreen:Lcom/etherealnymph/courseflow/NotesScreen;

    if-eqz p0, :cond_e

    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/NotesScreen;->lockNow()V

    :cond_e
    return-void
.end method

.method public final openExactAlarmSettings()V
    .registers 6

    const-string v0, "package:"

    .line 457
    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v2, 0x1f

    if-lt v1, v2, :cond_27

    .line 459
    :try_start_8
    new-instance v1, Landroid/content/Intent;

    const-string v2, "android.settings.REQUEST_SCHEDULE_EXACT_ALARM"

    .line 460
    invoke-virtual {p0}, Landroid/content/Context;->getPackageName()Ljava/lang/String;

    move-result-object v3

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4, v0}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v4, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v0

    invoke-direct {v1, v2, v0}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V

    .line 461
    invoke-virtual {p0, v1}, Landroid/content/Context;->startActivity(Landroid/content/Intent;)V
    :try_end_26
    .catch Ljava/lang/Exception; {:try_start_8 .. :try_end_26} :catch_27

    return-void

    .line 466
    :catch_27
    :cond_27
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/MainActivity;->openAppSettings()V

    return-void
.end method

.method public final openNewTodo()V
    .registers 3

    const/4 v0, 0x1

    .line 395
    iput-boolean v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->openNewTodo:Z

    const/4 v1, 0x3

    .line 396
    invoke-virtual {p0, v1, v0}, Lcom/etherealnymph/courseflow/MainActivity;->showTab(IZ)V

    return-void
.end method

.method public final openNotificationSettings()V
    .registers 4

    .line 447
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.settings.APP_NOTIFICATION_SETTINGS"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v1, "android.provider.extra.APP_PACKAGE"

    .line 448
    invoke-virtual {p0}, Landroid/content/Context;->getPackageName()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 450
    :try_start_10
    invoke-virtual {p0, v0}, Landroid/content/Context;->startActivity(Landroid/content/Intent;)V
    :try_end_13
    .catch Ljava/lang/Exception; {:try_start_10 .. :try_end_13} :catch_14

    goto :goto_17

    .line 452
    :catch_14
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/MainActivity;->openAppSettings()V

    :goto_17
    return-void
.end method

.method public final palette()Lcom/etherealnymph/courseflow/Palette;
    .registers 1

    .line 408
    iget-object p0, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    return-object p0
.end method

.method public final pickFile(Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;)V
    .registers 3

    .line 575
    iput-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->attachmentSink:Lcom/etherealnymph/courseflow/MainActivity$AttachmentSink;

    const/4 p1, 0x1

    .line 576
    iput-boolean p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->attachmentPickerActive:Z

    .line 577
    new-instance p1, Landroid/content/Intent;

    const-string v0, "android.intent.action.OPEN_DOCUMENT"

    invoke-direct {p1, v0}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v0, "android.intent.category.OPENABLE"

    .line 578
    invoke-virtual {p1, v0}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    const-string v0, "*/*"

    .line 579
    invoke-virtual {p1, v0}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    const/16 v0, 0x6d

    .line 580
    invoke-virtual {p0, p1, v0}, Landroid/app/Activity;->startActivityForResult(Landroid/content/Intent;I)V

    return-void
.end method

.method public final pickImage(Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;)V
    .registers 3

    .line 541
    iput-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->attachmentSink:Lcom/etherealnymph/courseflow/MainActivity$AttachmentSink;

    const/4 p1, 0x1

    .line 542
    iput-boolean p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->attachmentPickerActive:Z

    .line 543
    new-instance p1, Landroid/content/Intent;

    const-string v0, "android.intent.action.OPEN_DOCUMENT"

    invoke-direct {p1, v0}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v0, "android.intent.category.OPENABLE"

    .line 544
    invoke-virtual {p1, v0}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    const-string v0, "image/*"

    .line 545
    invoke-virtual {p1, v0}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    const/16 v0, 0x6b

    .line 546
    invoke-virtual {p0, p1, v0}, Landroid/app/Activity;->startActivityForResult(Landroid/content/Intent;I)V

    return-void
.end method

.method public final refresh()V
    .registers 3

    .line 387
    iget v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->tab:I

    const/4 v1, 0x0

    invoke-virtual {p0, v0, v1}, Lcom/etherealnymph/courseflow/MainActivity;->showTab(IZ)V

    return-void
.end method

.method public final requestRecordPermission(Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;)V
    .registers 4

    const-string v0, "android.permission.RECORD_AUDIO"

    .line 584
    invoke-virtual {p0, v0}, Landroid/content/Context;->checkSelfPermission(Ljava/lang/String;)I

    move-result v1

    if-nez v1, :cond_c

    .line 586
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda3;->run()V

    return-void

    .line 589
    :cond_c
    iput-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->pendingRecordAction:Ljava/lang/Runnable;

    .line 590
    filled-new-array {v0}, [Ljava/lang/String;

    move-result-object p1

    const/16 v0, 0x5b

    invoke-virtual {p0, p1, v0}, Landroid/app/Activity;->requestPermissions([Ljava/lang/String;I)V

    return-void
.end method

.method public final setThemeMode(Ljava/lang/String;)V
    .registers 4

    .line 416
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->store:Lcom/etherealnymph/courseflow/Store;

    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iput-object p1, v1, Lcom/etherealnymph/courseflow/Store$Data;->theme:Ljava/lang/String;

    .line 417
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 418
    invoke-virtual {p0}, Landroid/app/Activity;->recreate()V

    return-void
.end method

.method public final showTab(IZ)V
    .registers 8

    .line 338
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->screen:Lcom/etherealnymph/courseflow/MainActivity$Screen;

    if-eqz v0, :cond_7

    invoke-interface {v0}, Lcom/etherealnymph/courseflow/MainActivity$Screen;->onStop()V

    .line 341
    :cond_7
    iget-object v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->notesScreen:Lcom/etherealnymph/courseflow/NotesScreen;

    if-eqz v0, :cond_e

    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/NotesScreen;->lockNow()V

    :cond_e
    const/4 v0, 0x6

    .line 342
    invoke-static {v0, p1}, Ljava/lang/Math;->min(II)I

    move-result p1

    const/4 v0, 0x0

    invoke-static {v0, p1}, Ljava/lang/Math;->max(II)I

    move-result p1

    iput p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->tab:I

    .line 328
    iget-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->navItems:Ljava/util/ArrayList;

    invoke-virtual {p1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object p1

    :goto_20
    invoke-interface {p1}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    const/4 v2, 0x1

    if-eqz v1, :cond_6f

    invoke-interface {p1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/MainActivity$NavItem;

    .line 329
    iget v3, v1, Lcom/etherealnymph/courseflow/MainActivity$NavItem;->index:I

    iget v4, p0, Lcom/etherealnymph/courseflow/MainActivity;->tab:I

    if-ne v3, v4, :cond_34

    goto :goto_35

    :cond_34
    move v2, v0

    :goto_35
    if-eqz v2, :cond_3c

    .line 330
    iget-object v3, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v3, v3, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    goto :goto_3d

    :cond_3c
    move v3, v0

    :goto_3d
    const/high16 v4, 0x41600000    # 14.0f

    invoke-static {p0, v3, v4}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v3

    iget-object v4, v1, Lcom/etherealnymph/courseflow/MainActivity$NavItem;->holder:Landroid/widget/FrameLayout;

    invoke-virtual {v4, v3}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 331
    iget-object v3, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    if-eqz v2, :cond_4f

    iget v3, v3, Lcom/etherealnymph/courseflow/Palette;->primary:I

    goto :goto_51

    :cond_4f
    iget v3, v3, Lcom/etherealnymph/courseflow/Palette;->faint:I

    :goto_51
    iget-object v4, v1, Lcom/etherealnymph/courseflow/MainActivity$NavItem;->icon:Landroid/widget/ImageView;

    invoke-virtual {v4, v3}, Landroid/widget/ImageView;->setColorFilter(I)V

    .line 332
    iget-object v3, p0, Lcom/etherealnymph/courseflow/MainActivity;->p:Lcom/etherealnymph/courseflow/Palette;

    if-eqz v2, :cond_5d

    iget v3, v3, Lcom/etherealnymph/courseflow/Palette;->primary:I

    goto :goto_5f

    :cond_5d
    iget v3, v3, Lcom/etherealnymph/courseflow/Palette;->faint:I

    :goto_5f
    iget-object v1, v1, Lcom/etherealnymph/courseflow/MainActivity$NavItem;->label:Landroid/widget/TextView;

    invoke-virtual {v1, v3}, Landroid/widget/TextView;->setTextColor(I)V

    if-eqz v2, :cond_69

    .line 333
    sget-object v2, Lcom/etherealnymph/courseflow/Ui;->MEDIUM:Landroid/graphics/Typeface;

    goto :goto_6b

    :cond_69
    sget-object v2, Lcom/etherealnymph/courseflow/Ui;->REGULAR:Landroid/graphics/Typeface;

    :goto_6b
    invoke-virtual {v1, v2}, Landroid/widget/TextView;->setTypeface(Landroid/graphics/Typeface;)V

    goto :goto_20

    .line 426
    :cond_6f
    invoke-virtual {p0}, Landroid/app/Activity;->getCurrentFocus()Landroid/view/View;

    move-result-object p1

    if-eqz p1, :cond_89

    const-string v1, "input_method"

    .line 428
    invoke-virtual {p0, v1}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Landroid/view/inputmethod/InputMethodManager;

    if-eqz v1, :cond_86

    .line 429
    invoke-virtual {p1}, Landroid/view/View;->getWindowToken()Landroid/os/IBinder;

    move-result-object v3

    invoke-virtual {v1, v3, v0}, Landroid/view/inputmethod/InputMethodManager;->hideSoftInputFromWindow(Landroid/os/IBinder;I)Z

    .line 430
    :cond_86
    invoke-virtual {p1}, Landroid/view/View;->clearFocus()V

    .line 346
    :cond_89
    iget p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->tab:I

    packed-switch p1, :pswitch_data_10c

    .line 369
    new-instance p1, Lcom/etherealnymph/courseflow/ScheduleScreen;

    invoke-direct {p1, p0}, Lcom/etherealnymph/courseflow/ScheduleScreen;-><init>(Lcom/etherealnymph/courseflow/MainActivity;)V

    goto :goto_bd

    .line 365
    :pswitch_94
    new-instance p1, Lcom/etherealnymph/courseflow/AlarmScreen;

    invoke-direct {p1, p0, v2}, Lcom/etherealnymph/courseflow/AlarmScreen;-><init>(Lcom/etherealnymph/courseflow/MainActivity;I)V

    goto :goto_bd

    .line 362
    :pswitch_9a
    new-instance p1, Lcom/etherealnymph/courseflow/RecordingsScreen;

    invoke-direct {p1, p0}, Lcom/etherealnymph/courseflow/RecordingsScreen;-><init>(Lcom/etherealnymph/courseflow/MainActivity;)V

    goto :goto_bd

    .line 359
    :pswitch_a0
    new-instance p1, Lcom/etherealnymph/courseflow/AlarmScreen;

    invoke-direct {p1, p0, v0}, Lcom/etherealnymph/courseflow/AlarmScreen;-><init>(Lcom/etherealnymph/courseflow/MainActivity;I)V

    goto :goto_bd

    .line 355
    :pswitch_a6
    new-instance p1, Lcom/etherealnymph/courseflow/TodosScreen;

    iget-boolean v1, p0, Lcom/etherealnymph/courseflow/MainActivity;->openNewTodo:Z

    invoke-direct {p1, p0, v1}, Lcom/etherealnymph/courseflow/TodosScreen;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Z)V

    .line 356
    iput-boolean v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->openNewTodo:Z

    goto :goto_bd

    .line 351
    :pswitch_b0
    new-instance p1, Lcom/etherealnymph/courseflow/NotesScreen;

    invoke-direct {p1, p0}, Lcom/etherealnymph/courseflow/NotesScreen;-><init>(Lcom/etherealnymph/courseflow/MainActivity;)V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->notesScreen:Lcom/etherealnymph/courseflow/NotesScreen;

    goto :goto_bd

    .line 348
    :pswitch_b8
    new-instance p1, Lcom/etherealnymph/courseflow/AgendaScreen;

    invoke-direct {p1, p0}, Lcom/etherealnymph/courseflow/AgendaScreen;-><init>(Lcom/etherealnymph/courseflow/MainActivity;)V

    .line 372
    :goto_bd
    iput-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->screen:Lcom/etherealnymph/courseflow/MainActivity$Screen;

    .line 373
    invoke-interface {p1}, Lcom/etherealnymph/courseflow/MainActivity$Screen;->build()Landroid/view/View;

    move-result-object p1

    .line 374
    iget-object v1, p0, Lcom/etherealnymph/courseflow/MainActivity;->contentFrame:Landroid/widget/FrameLayout;

    invoke-virtual {v1}, Landroid/view/ViewGroup;->removeAllViews()V

    .line 375
    iget-object v1, p0, Lcom/etherealnymph/courseflow/MainActivity;->contentFrame:Landroid/widget/FrameLayout;

    new-instance v2, Landroid/widget/FrameLayout$LayoutParams;

    const/4 v3, -0x1

    invoke-direct {v2, v3, v3}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v1, p1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    if-eqz p2, :cond_103

    const/4 p2, 0x0

    .line 378
    invoke-virtual {p1, p2}, Landroid/view/View;->setAlpha(F)V

    const/high16 v1, 0x41200000    # 10.0f

    .line 379
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    int-to-float v1, v1

    invoke-virtual {p1, v1}, Landroid/view/View;->setTranslationY(F)V

    .line 380
    invoke-virtual {p1}, Landroid/view/View;->animate()Landroid/view/ViewPropertyAnimator;

    move-result-object p1

    const/high16 v1, 0x3f800000    # 1.0f

    invoke-virtual {p1, v1}, Landroid/view/ViewPropertyAnimator;->alpha(F)Landroid/view/ViewPropertyAnimator;

    move-result-object p1

    invoke-virtual {p1, p2}, Landroid/view/ViewPropertyAnimator;->translationY(F)Landroid/view/ViewPropertyAnimator;

    move-result-object p1

    const-wide/16 v1, 0xe6

    invoke-virtual {p1, v1, v2}, Landroid/view/ViewPropertyAnimator;->setDuration(J)Landroid/view/ViewPropertyAnimator;

    move-result-object p1

    new-instance p2, Landroid/view/animation/DecelerateInterpolator;

    invoke-direct {p2}, Landroid/view/animation/DecelerateInterpolator;-><init>()V

    .line 381
    invoke-virtual {p1, p2}, Landroid/view/ViewPropertyAnimator;->setInterpolator(Landroid/animation/TimeInterpolator;)Landroid/view/ViewPropertyAnimator;

    move-result-object p1

    invoke-virtual {p1}, Landroid/view/ViewPropertyAnimator;->start()V

    .line 383
    :cond_103
    iget p1, p0, Lcom/etherealnymph/courseflow/MainActivity;->tab:I

    const/4 p2, 0x3

    if-ne p1, p2, :cond_10b

    invoke-virtual {p0, v0}, Lcom/etherealnymph/courseflow/MainActivity;->maybeAskNotifications(Z)V

    :cond_10b
    return-void

    :pswitch_data_10c
    .packed-switch 0x1
        :pswitch_b8
        :pswitch_b0
        :pswitch_a6
        :pswitch_a0
        :pswitch_9a
        :pswitch_94
    .end packed-switch
.end method

.method public final store()Lcom/etherealnymph/courseflow/Store;
    .registers 1

    .line 404
    iget-object p0, p0, Lcom/etherealnymph/courseflow/MainActivity;->store:Lcom/etherealnymph/courseflow/Store;

    return-object p0
.end method

.method public final testNotification()V
    .registers 4

    .line 479
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->canPostNotifications(Landroid/content/Context;)Z

    move-result v0

    if-nez v0, :cond_10

    const/4 v0, 0x1

    .line 480
    invoke-virtual {p0, v0}, Lcom/etherealnymph/courseflow/MainActivity;->maybeAskNotifications(Z)V

    const-string v0, "\u8bf7\u5148\u5141\u8bb8\u901a\u77e5\uff0c\u518d\u53d1\u9001\u6d4b\u8bd5\u63d0\u9192"

    .line 481
    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    return-void

    .line 227
    :cond_10
    new-instance v0, Lcom/etherealnymph/courseflow/Store$Todo;

    invoke-direct {v0}, Lcom/etherealnymph/courseflow/Store$Todo;-><init>()V

    const-string v1, "test"

    .line 228
    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    const-string v1, "\u65f6\u5c7f \u00b7 \u63d0\u9192\u6d4b\u8bd5"

    .line 229
    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Todo;->title:Ljava/lang/String;

    const-string v1, "\u901a\u77e5\u5de5\u4f5c\u6b63\u5e38\u3002\u4f60\u7684\u5f85\u529e\u4f1a\u5728\u8bbe\u5b9a\u65f6\u95f4\u51fa\u73b0\u5728\u8fd9\u91cc\u3002"

    .line 230
    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Todo;->note:Ljava/lang/String;

    .line 231
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v1

    iput-wide v1, v0, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    const-string v1, "due"

    .line 168
    invoke-static {p0, v0, v1}, Lcom/etherealnymph/courseflow/Pickers;->showNotification(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;Ljava/lang/String;)V

    const-string v0, "\u5df2\u53d1\u9001\u6d4b\u8bd5\u901a\u77e5"

    .line 485
    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    return-void
.end method

.method public final toggleTheme()V
    .registers 2

    .line 422
    iget-boolean v0, p0, Lcom/etherealnymph/courseflow/MainActivity;->dark:Z

    if-eqz v0, :cond_7

    const-string v0, "light"

    goto :goto_9

    :cond_7
    const-string v0, "dark"

    :goto_9
    invoke-virtual {p0, v0}, Lcom/etherealnymph/courseflow/MainActivity;->setThemeMode(Ljava/lang/String;)V

    return-void
.end method
