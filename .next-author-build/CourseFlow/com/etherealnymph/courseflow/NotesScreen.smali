.class public final Lcom/etherealnymph/courseflow/NotesScreen;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Lcom/etherealnymph/courseflow/MainActivity$Screen;


# instance fields
.field private final a:Lcom/etherealnymph/courseflow/MainActivity;

.field private contentHost:Landroid/widget/FrameLayout;

.field private listHost:Landroid/widget/LinearLayout;

.field private needsRebuild:Z

.field private final p:Lcom/etherealnymph/courseflow/Palette;

.field private privateSheet:Lcom/etherealnymph/courseflow/Sheet;

.field private privateTab:Z

.field private query:Ljava/lang/String;

.field private root:Landroid/widget/LinearLayout;

.field private search:Landroid/widget/EditText;

.field private final store:Lcom/etherealnymph/courseflow/Store;

.field private unlocked:Z

.field private vault:Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;


# direct methods
.method public static $r8$lambda$-0PvcoObHOaEmYfv1Hv7pYkfHWQ(Lcom/etherealnymph/courseflow/NotesScreen;)V
    .registers 8

    .line 680
    new-instance v0, Lcom/etherealnymph/courseflow/Sheet;

    .line 680
    iget-boolean v1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->privateTab:Z

    if-eqz v1, :cond_9

    const-string v2, "\u79c1\u5bc6\u7b14\u8bb0"

    goto :goto_b

    :cond_9
    const-string v2, "\u7b14\u8bb0\u4e0e\u5f85\u529e"

    :goto_b
    if-eqz v1, :cond_10

    const-string v1, "\u52a0\u5bc6\u7a7a\u95f4"

    goto :goto_12

    :cond_10
    const-string v1, "\u6570\u636e\u53ef\u4ee5\u968f\u65f6\u5e26\u8d70"

    .line 681
    :goto_12
    iget-object v3, p0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object v4, p0, Lcom/etherealnymph/courseflow/NotesScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-direct {v0, v3, v4, v2, v1}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    .line 682
    iget-boolean v1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->privateTab:Z

    const v2, 0x7f030023

    if-nez v1, :cond_4e

    .line 683
    new-instance v1, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;

    const/4 v3, 0x0

    invoke-direct {v1, p0, v0, v3}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;I)V

    const v3, 0x7f03000d

    const-string v4, "\u5bfc\u5165\u7b14\u8bb0\u4e0e\u5f85\u529e"

    const-string v5, "\u4ece JSON \u6587\u4ef6\u5408\u5e76\u6216\u66ff\u6362"

    invoke-static {v0, v3, v4, v5, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 688
    new-instance v1, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;

    const/4 v3, 0x1

    invoke-direct {v1, p0, v0, v3}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;I)V

    const-string v3, "\u5bfc\u51fa\u7b14\u8bb0\u4e0e\u5f85\u529e"

    const-string v4, "\u5305\u62ec\u52a0\u5bc6\u7684\u79c1\u5bc6\u7b14\u8bb0\u5907\u4efd"

    invoke-static {v0, v2, v3, v4, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 693
    new-instance v1, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;

    const/4 v2, 0x2

    invoke-direct {v1, p0, v0, v2}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;I)V

    const p0, 0x7f030010

    const-string v2, "\u5173\u4e8e\u5bfc\u5165\u5bfc\u51fa"

    const-string v3, "\u79c1\u5bc6\u5185\u5bb9\u4ee5\u5bc6\u6587\u5bfc\u51fa\uff0c\u9700\u8981\u539f\u5bc6\u7801\u89e3\u9501"

    invoke-static {v0, p0, v2, v3, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V

    goto :goto_9d

    .line 699
    :cond_4e
    iget-boolean v1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->unlocked:Z

    const v3, 0x7f030012

    if-eqz v1, :cond_90

    .line 700
    new-instance v1, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;

    const/4 v4, 0x3

    invoke-direct {v1, p0, v0, v4}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;I)V

    const v4, 0x7f03001e

    const-string v5, "\u4fee\u6539\u79c1\u5bc6\u5bc6\u7801"

    const-string v6, "\u4f1a\u7528\u65b0\u5bc6\u7801\u91cd\u65b0\u52a0\u5bc6\u5168\u90e8\u79c1\u5bc6\u7b14\u8bb0"

    invoke-static {v0, v4, v5, v6, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 705
    new-instance v1, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;

    const/4 v4, 0x4

    invoke-direct {v1, p0, v0, v4}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;I)V

    const-string v4, "\u7acb\u5373\u9501\u5b9a"

    const-string v5, "\u6e05\u9664\u5185\u5b58\u4e2d\u7684\u89e3\u5bc6\u5185\u5bb9"

    invoke-static {v0, v3, v4, v5, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 711
    new-instance v1, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;

    const/4 v3, 0x5

    invoke-direct {v1, p0, v0, v3}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;I)V

    const-string v3, "\u5bfc\u51fa\u52a0\u5bc6\u5907\u4efd"

    const-string v4, "\u5bc6\u6587\u5bfc\u51fa\uff0c\u9700\u539f\u5bc6\u7801\u89e3\u9501"

    invoke-static {v0, v2, v3, v4, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 716
    new-instance v1, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;

    const/4 v2, 0x6

    invoke-direct {v1, p0, v0, v2}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;I)V

    const p0, 0x7f030024

    const-string v2, "\u91cd\u7f6e\u79c1\u5bc6\u7a7a\u95f4"

    const-string v3, "\u6c38\u4e45\u5220\u9664\u5168\u90e8\u79c1\u5bc6\u7b14\u8bb0"

    invoke-static {v0, p0, v2, v3, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V

    goto :goto_9d

    .line 722
    :cond_90
    new-instance v1, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;

    const/4 v2, 0x7

    invoke-direct {v1, p0, v0, v2}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda4;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;I)V

    const-string p0, "\u89e3\u9501\u79c1\u5bc6\u7a7a\u95f4"

    const-string v2, "\u8f93\u5165\u5bc6\u7801\u67e5\u770b\u4e0e\u7f16\u8f91"

    invoke-static {v0, v3, p0, v2, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 729
    :goto_9d
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method public static synthetic $r8$lambda$4dEQsl1Rqs088FmYiPfIZx-3anQ(Lcom/etherealnymph/courseflow/NotesScreen;)V
    .registers 2

    const/4 v0, 0x0

    .line 232
    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/NotesScreen;->editNote(Lcom/etherealnymph/courseflow/Store$Note;)V

    return-void
.end method

.method public static synthetic $r8$lambda$E4Wx3C4DVWqNBGX5XWfRlbhV2Ww(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 707
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 708
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/NotesScreen;->lockNow()V

    .line 709
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/NotesScreen;->rebuildAll()V

    return-void
.end method

.method public static synthetic $r8$lambda$GMDn1AwGfeiuSbCY3jOFT--iX2A(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Store$Note;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 11

    .line 391
    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 391
    iget-object v1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v2, "\u5220\u9664\u8fd9\u6761\u7b14\u8bb0\uff1f"

    const-string v3, "\u5220\u9664\u540e\u65e0\u6cd5\u6062\u590d\u3002"

    const-string v4, "\u5220\u9664"

    const/4 v5, 0x1

    new-instance v6, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda10;

    const/4 v7, 0x2

    invoke-direct {v6, p0, p1, p2, v7}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda10;-><init>(Lcom/etherealnymph/courseflow/MainActivity$Screen;Ljava/lang/Object;Lcom/etherealnymph/courseflow/Sheet;I)V

    invoke-static/range {v0 .. v6}, Lcom/etherealnymph/courseflow/Sheet;->confirm(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    return-void
.end method

.method public static synthetic $r8$lambda$H1EE8ZxVzwh2zJQyCkz1i5d0Ic0(Lcom/etherealnymph/courseflow/NotesScreen;)V
    .registers 4

    .line 525
    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->store:Lcom/etherealnymph/courseflow/Store;

    .line 525
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    const/4 v2, 0x0

    iput-object v2, v1, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 526
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Store;->save()V

    const/4 v0, 0x0

    .line 527
    iput-boolean v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->unlocked:Z

    .line 528
    iput-object v2, p0, Lcom/etherealnymph/courseflow/NotesScreen;->vault:Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;

    .line 529
    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->privateSheet:Lcom/etherealnymph/courseflow/Sheet;

    if-eqz v0, :cond_16

    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 530
    :cond_16
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/NotesScreen;->rebuildAll()V

    .line 531
    iget-object p0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    const-string v0, "\u79c1\u5bc6\u7a7a\u95f4\u5df2\u91cd\u7f6e"

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    return-void
.end method

.method public static synthetic $r8$lambda$HNB5EiiMX7WaYPS81U8YSEOPwt8(Lcom/etherealnymph/courseflow/NotesScreen;)V
    .registers 2

    .line 114
    iget-boolean v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->privateTab:Z

    if-eqz v0, :cond_e

    const/4 v0, 0x0

    .line 115
    iput-boolean v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->privateTab:Z

    const-string v0, ""

    .line 116
    iput-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->query:Ljava/lang/String;

    .line 117
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/NotesScreen;->rebuildAll()V

    :cond_e
    return-void
.end method

.method public static synthetic $r8$lambda$IIpZwMYePkVjvrV1E89sTELl_sA(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 4

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 695
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    const-string p1, "\u5173\u4e8e\u7b14\u8bb0\u5bfc\u51fa"

    const-string v0, "\u5bfc\u51fa\u7684 JSON \u5305\u542b\u666e\u901a\u7b14\u8bb0\u4e0e\u5f85\u529e\uff1b\u5982\u679c\u5df2\u7ecf\u521b\u5efa\u79c1\u5bc6\u7a7a\u95f4\uff0c\u8fd8\u4f1a\u5305\u542b AES-256-GCM \u52a0\u5bc6\u540e\u7684\u79c1\u5bc6\u7b14\u8bb0\u5bc6\u6587\u4e0e\u6821\u9a8c\u4fe1\u606f\u3002\n\n\u5bc6\u7801\u672c\u8eab\u6c38\u8fdc\u4e0d\u4f1a\u5199\u5165\u6587\u4ef6\uff0c\u56e0\u6b64\u5bfc\u5165\u540e\u4ecd\u9700\u4f7f\u7528\u539f\u6765\u7684\u5bc6\u7801\u89e3\u9501\u3002\u82e5\u5f53\u524d\u8bbe\u5907\u5df2\u6709\u4e0d\u540c\u7684\u79c1\u5bc6\u5bc6\u7801\uff0c\u5bc6\u6587\u4f1a\u88ab\u8df3\u8fc7\u3002"

    .line 696
    iget-object v1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-static {v1, p0, p1, v0}, Lcom/etherealnymph/courseflow/Sheet;->alert(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method public static synthetic $r8$lambda$KMAEo64nAWm_Hyw3zxohdaxbUKI(Lcom/etherealnymph/courseflow/NotesScreen;[ZLandroid/widget/TextView;)V
    .registers 5

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const/4 v0, 0x0

    .line 355
    aget-boolean v1, p1, v0

    xor-int/lit8 v1, v1, 0x1

    aput-boolean v1, p1, v0

    .line 356
    iget-object p0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-static {p2, v1, p0}, Lcom/etherealnymph/courseflow/Ui;->setChipSelected(Landroid/widget/TextView;ZLcom/etherealnymph/courseflow/Palette;)V

    return-void
.end method

.method public static synthetic $r8$lambda$L_BhFR20EEMdgbn-buVAU6B1jS4(Lcom/etherealnymph/courseflow/NotesScreen;Landroid/widget/EditText;)V
    .registers 4

    .line 504
    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->store:Lcom/etherealnymph/courseflow/Store;

    .line 504
    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    invoke-virtual {p1}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-static {v0, v1}, Lcom/etherealnymph/courseflow/PrivateVault;->unlock(Lcom/etherealnymph/courseflow/Store$Vault;Ljava/lang/String;)Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;

    move-result-object v0

    if-nez v0, :cond_21

    .line 506
    iget-object p0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    const-string v0, "\u5bc6\u7801\u4e0d\u6b63\u786e"

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    const-string p0, ""

    .line 507
    invoke-virtual {p1, p0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    goto :goto_2c

    .line 510
    :cond_21
    iput-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->vault:Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;

    const/4 p1, 0x1

    .line 511
    iput-boolean p1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->unlocked:Z

    const/4 p1, 0x0

    .line 512
    iput-boolean p1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->needsRebuild:Z

    .line 513
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/NotesScreen;->rebuildAll()V

    :goto_2c
    return-void
.end method

.method public static synthetic $r8$lambda$M-FgBiAFRvBlh0knJ_TOGwRElTU(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 724
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    const/4 p1, 0x0

    .line 725
    iput-boolean p1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->unlocked:Z

    .line 726
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/NotesScreen;->rebuildAll()V

    return-void
.end method

.method public static synthetic $r8$lambda$QZyohgrl_d2Xj5YkZYXoB44Lr_o(Lcom/etherealnymph/courseflow/NotesScreen;)V
    .registers 2

    const/4 v0, 0x0

    .line 93
    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/NotesScreen;->editNote(Lcom/etherealnymph/courseflow/Store$Note;)V

    return-void
.end method

.method public static synthetic $r8$lambda$QkgWNXo489Hezha4Mk2j_CCISWM(Lcom/etherealnymph/courseflow/NotesScreen;Ljava/lang/String;Lcom/etherealnymph/courseflow/Store$Note;)Z
    .registers 3

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 222
    iget-object p0, p2, Lcom/etherealnymph/courseflow/Store$Note;->title:Ljava/lang/String;

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/NotesScreen;->matches(Ljava/lang/String;Ljava/lang/String;)Z

    move-result p0

    if-nez p0, :cond_15

    iget-object p0, p2, Lcom/etherealnymph/courseflow/Store$Note;->body:Ljava/lang/String;

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/NotesScreen;->matches(Ljava/lang/String;Ljava/lang/String;)Z

    move-result p0

    if-nez p0, :cond_15

    const/4 p0, 0x1

    goto :goto_16

    :cond_15
    const/4 p0, 0x0

    :goto_16
    return p0
.end method

.method public static synthetic $r8$lambda$R8lq7FZr7EVd21MwViJd8rJILgc(Lcom/etherealnymph/courseflow/NotesScreen;Landroid/widget/EditText;Lcom/etherealnymph/courseflow/RichEditText;Lcom/etherealnymph/courseflow/RichEditorHelper;Lcom/etherealnymph/courseflow/Store$Note;[I[ZZLcom/etherealnymph/courseflow/Sheet;)V
    .registers 11

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 363
    invoke-virtual {p1}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p1

    .line 364
    invoke-virtual {p2}, Lcom/etherealnymph/courseflow/RichEditText;->getMarkup()Ljava/lang/String;

    move-result-object p2

    .line 365
    invoke-virtual {p1}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    iget-object v1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    if-eqz v0, :cond_35

    invoke-virtual {p2}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_35

    invoke-virtual {p3}, Lcom/etherealnymph/courseflow/RichEditorHelper;->attachments()Ljava/util/ArrayList;

    move-result-object v0

    invoke-virtual {v0}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_35

    const-string p0, "\u5199\u70b9\u5185\u5bb9\u518d\u4fdd\u5b58\u5427"

    .line 366
    invoke-static {v1, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto :goto_9e

    .line 369
    :cond_35
    invoke-virtual {p1}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_3d

    const-string p1, "\u65e0\u6807\u9898"

    :cond_3d
    iput-object p1, p4, Lcom/etherealnymph/courseflow/Store$Note;->title:Ljava/lang/String;

    .line 370
    iput-object p2, p4, Lcom/etherealnymph/courseflow/Store$Note;->body:Ljava/lang/String;

    .line 371
    invoke-virtual {p3}, Lcom/etherealnymph/courseflow/RichEditorHelper;->attachments()Ljava/util/ArrayList;

    move-result-object p1

    iput-object p1, p4, Lcom/etherealnymph/courseflow/Store$Note;->attachments:Ljava/util/ArrayList;

    const/4 p1, 0x0

    .line 372
    aget p2, p5, p1

    iput p2, p4, Lcom/etherealnymph/courseflow/Store$Note;->color:I

    .line 373
    aget-boolean p2, p6, p1

    iput-boolean p2, p4, Lcom/etherealnymph/courseflow/Store$Note;->pinned:Z

    .line 374
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide p2

    iput-wide p2, p4, Lcom/etherealnymph/courseflow/Store$Note;->updatedAt:J

    .line 375
    iget-object p2, p0, Lcom/etherealnymph/courseflow/NotesScreen;->store:Lcom/etherealnymph/courseflow/Store;

    if-eqz p7, :cond_62

    iget-object p1, p2, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    invoke-virtual {p1, p4}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_8b

    .line 377
    :cond_62
    :goto_62
    iget-object p3, p2, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object p3, p3, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    invoke-virtual {p3}, Ljava/util/ArrayList;->size()I

    move-result p3

    if-ge p1, p3, :cond_8b

    .line 378
    iget-object p3, p2, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object p3, p3, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    invoke-virtual {p3, p1}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object p3

    check-cast p3, Lcom/etherealnymph/courseflow/Store$Note;

    iget-object p3, p3, Lcom/etherealnymph/courseflow/Store$Note;->id:Ljava/lang/String;

    iget-object p5, p4, Lcom/etherealnymph/courseflow/Store$Note;->id:Ljava/lang/String;

    invoke-virtual {p3, p5}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p3

    if-eqz p3, :cond_88

    .line 379
    iget-object p3, p2, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object p3, p3, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    invoke-virtual {p3, p1, p4}, Ljava/util/ArrayList;->set(ILjava/lang/Object;)Ljava/lang/Object;

    goto :goto_8b

    :cond_88
    add-int/lit8 p1, p1, 0x1

    goto :goto_62

    .line 384
    :cond_8b
    :goto_8b
    invoke-virtual {p2}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 385
    invoke-virtual {p8}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 386
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/NotesScreen;->rebuildAll()V

    if-eqz p7, :cond_99

    const-string p0, "\u7b14\u8bb0\u5df2\u4fdd\u5b58"

    goto :goto_9b

    :cond_99
    const-string p0, "\u4fee\u6539\u5df2\u4fdd\u5b58"

    .line 387
    :goto_9b
    invoke-static {v1, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    :goto_9e
    return-void
.end method

.method public static synthetic $r8$lambda$S8R0jYiAjvHLKApzTiObmHzmm3E(Lcom/etherealnymph/courseflow/NotesScreen;)V
    .registers 2

    const/4 v0, 0x0

    .line 549
    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/NotesScreen;->editPrivate(Lcom/etherealnymph/courseflow/PrivateVault$Secret;)V

    return-void
.end method

.method public static synthetic $r8$lambda$SL8qgznqqUSkOJTa8YJ9aq_gSGI(Lcom/etherealnymph/courseflow/NotesScreen;Landroid/widget/EditText;Lcom/etherealnymph/courseflow/RichEditText;Lcom/etherealnymph/courseflow/RichEditorHelper;Lcom/etherealnymph/courseflow/PrivateVault$Secret;ZLcom/etherealnymph/courseflow/Sheet;)V
    .registers 12

    .line 628
    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->store:Lcom/etherealnymph/courseflow/Store;

    .line 628
    invoke-virtual {p1}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p1

    .line 629
    invoke-virtual {p2}, Lcom/etherealnymph/courseflow/RichEditText;->getMarkup()Ljava/lang/String;

    move-result-object p2

    .line 630
    invoke-virtual {p1}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    iget-object v2, p0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    if-eqz v1, :cond_35

    invoke-virtual {p2}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-eqz v1, :cond_35

    invoke-virtual {p3}, Lcom/etherealnymph/courseflow/RichEditorHelper;->attachments()Ljava/util/ArrayList;

    move-result-object v1

    invoke-virtual {v1}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v1

    if-eqz v1, :cond_35

    const-string p0, "\u5199\u70b9\u5185\u5bb9\u518d\u4fdd\u5b58\u5427"

    .line 631
    invoke-static {v2, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto/16 :goto_ce

    .line 634
    :cond_35
    invoke-virtual {p1}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-eqz v1, :cond_3d

    const-string p1, "\u65e0\u6807\u9898"

    :cond_3d
    iput-object p1, p4, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->title:Ljava/lang/String;

    .line 635
    iput-object p2, p4, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->body:Ljava/lang/String;

    .line 636
    invoke-virtual {p3}, Lcom/etherealnymph/courseflow/RichEditorHelper;->attachments()Ljava/util/ArrayList;

    move-result-object p1

    iput-object p1, p4, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->attachments:Ljava/util/ArrayList;

    .line 637
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide p1

    iput-wide p1, p4, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->updatedAt:J

    .line 639
    :try_start_4d
    iget-object p1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->vault:Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;

    iget-object p1, p1, Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;->key:Ljavax/crypto/SecretKey;

    invoke-static {p4, p1}, Lcom/etherealnymph/courseflow/PrivateVault;->encrypt(Lcom/etherealnymph/courseflow/PrivateVault$Secret;Ljavax/crypto/SecretKey;)Lcom/etherealnymph/courseflow/Store$PrivateNote;

    move-result-object p1

    const/4 p2, 0x0

    move p3, p2

    .line 641
    :goto_57
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->size()I

    move-result v1

    const/4 v3, 0x1

    if-ge p3, v1, :cond_88

    .line 642
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v1, p3}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$PrivateNote;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$PrivateNote;->id:Ljava/lang/String;

    iget-object v4, p1, Lcom/etherealnymph/courseflow/Store$PrivateNote;->id:Ljava/lang/String;

    invoke-virtual {v1, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_85

    .line 643
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v1, p3, p1}, Ljava/util/ArrayList;->set(ILjava/lang/Object;)Ljava/lang/Object;

    move p3, v3

    goto :goto_89

    :cond_85
    add-int/lit8 p3, p3, 0x1

    goto :goto_57

    :cond_88
    move p3, p2

    :goto_89
    if-nez p3, :cond_94

    .line 648
    iget-object p3, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object p3, p3, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object p3, p3, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {p3, p1}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :cond_94
    if-eqz p5, :cond_9d

    .line 649
    iget-object p1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->vault:Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;

    iget-object p1, p1, Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;->notes:Ljava/util/ArrayList;

    invoke-virtual {p1, p2, p4}, Ljava/util/ArrayList;->add(ILjava/lang/Object;)V

    .line 650
    :cond_9d
    iget-object p1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->vault:Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;

    iget-object p1, p1, Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;->notes:Ljava/util/ArrayList;

    new-instance p2, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda1;

    invoke-direct {p2, v3}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda1;-><init>(I)V

    invoke-virtual {p1, p2}, Ljava/util/ArrayList;->sort(Ljava/util/Comparator;)V

    .line 651
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 652
    invoke-virtual {p6}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 653
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/NotesScreen;->rebuildAll()V

    const-string p0, "\u79c1\u5bc6\u7b14\u8bb0\u5df2\u52a0\u5bc6\u4fdd\u5b58"

    .line 654
    invoke-static {v2, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V
    :try_end_b7
    .catch Ljava/lang/Exception; {:try_start_4d .. :try_end_b7} :catch_b8

    goto :goto_ce

    :catch_b8
    move-exception p0

    .line 656
    invoke-virtual {p0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object p0

    new-instance p1, Ljava/lang/StringBuilder;

    const-string p2, "\u52a0\u5bc6\u5931\u8d25\uff1a"

    invoke-direct {p1, p2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    invoke-static {v2, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    :goto_ce
    return-void
.end method

.method public static synthetic $r8$lambda$S_4O9CwcwlAGztKDjvnv0210Z6s(Lcom/etherealnymph/courseflow/NotesScreen;Landroid/widget/LinearLayout;[I[Ljava/lang/Runnable;)V
    .registers 15

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 326
    invoke-virtual {p1}, Landroid/view/ViewGroup;->removeAllViews()V

    .line 327
    sget-object v0, Lcom/etherealnymph/courseflow/Palette;->NOTE_COLORS:[I

    const/4 v1, 0x0

    move v2, v1

    :goto_a
    const/4 v3, 0x6

    if-ge v2, v3, :cond_71

    aget v3, v0, v2

    .line 328
    new-instance v4, Landroid/widget/FrameLayout;

    iget-object v5, p0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-direct {v4, v5}, Landroid/widget/FrameLayout;-><init>(Landroid/content/Context;)V

    .line 329
    new-instance v6, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v7, 0x42180000    # 38.0f

    invoke-static {v5, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    const/high16 v8, 0x3f800000    # 1.0f

    invoke-direct {v6, v1, v7, v8}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    .line 330
    invoke-virtual {v4, v6}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 331
    new-instance v6, Landroid/view/View;

    invoke-direct {v6, v5}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    .line 332
    aget v7, p2, v1

    const/4 v8, 0x1

    if-ne v7, v3, :cond_32

    move v7, v8

    goto :goto_33

    :cond_32
    move v7, v1

    :goto_33
    if-eqz v7, :cond_3a

    .line 333
    iget-object v9, p0, Lcom/etherealnymph/courseflow/NotesScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v9, v9, Lcom/etherealnymph/courseflow/Palette;->ink:I

    goto :goto_3b

    :cond_3a
    move v9, v1

    :goto_3b
    if-eqz v7, :cond_40

    const/high16 v7, 0x40200000    # 2.5f

    goto :goto_41

    :cond_40
    const/4 v7, 0x0

    :goto_41
    const/high16 v10, 0x41800000    # 16.0f

    invoke-static {v5, v3, v9, v7, v10}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v7

    invoke-virtual {v6, v7}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 335
    new-instance v7, Landroid/widget/FrameLayout$LayoutParams;

    const/high16 v9, 0x41d80000    # 27.0f

    .line 336
    invoke-static {v5, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    invoke-static {v5, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-direct {v7, v10, v5}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    const/16 v5, 0x11

    .line 337
    iput v5, v7, Landroid/widget/FrameLayout$LayoutParams;->gravity:I

    .line 338
    invoke-virtual {v4, v6, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 339
    invoke-virtual {v4, v8}, Landroid/view/View;->setClickable(Z)V

    .line 340
    new-instance v5, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda7;

    invoke-direct {v5, p2, v3, p3}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda7;-><init>([II[Ljava/lang/Runnable;)V

    invoke-virtual {v4, v5}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 344
    invoke-virtual {p1, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    add-int/lit8 v2, v2, 0x1

    goto :goto_a

    :cond_71
    return-void
.end method

.method public static synthetic $r8$lambda$WFTujAG4V_knZ07D1d-HquUp5Oo(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/PrivateVault$Secret;)V
    .registers 2

    .line 590
    invoke-direct {p0, p1}, Lcom/etherealnymph/courseflow/NotesScreen;->editPrivate(Lcom/etherealnymph/courseflow/PrivateVault$Secret;)V

    return-void
.end method

.method public static $r8$lambda$XAJls-yiFe5C0sMc7Ww-4yqJOCI(Lcom/etherealnymph/courseflow/NotesScreen;Landroid/widget/EditText;Landroid/widget/EditText;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 10

    .line 742
    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->store:Lcom/etherealnymph/courseflow/Store;

    .line 742
    invoke-virtual {p1}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object p1

    .line 743
    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result v1

    const/4 v2, 0x4

    iget-object v3, p0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    if-ge v1, v2, :cond_1a

    const-string p0, "\u5bc6\u7801\u81f3\u5c11\u9700\u8981 4 \u4f4d"

    .line 744
    invoke-static {v3, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto/16 :goto_98

    .line 747
    :cond_1a
    invoke-virtual {p2}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p2

    invoke-virtual {p2}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object p2

    invoke-virtual {p1, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p2

    if-nez p2, :cond_2e

    const-string p0, "\u4e24\u6b21\u8f93\u5165\u7684\u5bc6\u7801\u4e0d\u4e00\u81f4"

    .line 748
    invoke-static {v3, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto :goto_98

    .line 752
    :cond_2e
    :try_start_2e
    iget-object p2, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object p2, p2, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object p2, p0, Lcom/etherealnymph/courseflow/NotesScreen;->vault:Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;

    .line 122
    invoke-static {p1}, Lcom/etherealnymph/courseflow/PrivateVault;->create(Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Vault;

    move-result-object v1

    .line 123
    iget-object v2, v1, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    sget v4, Lcom/etherealnymph/courseflow/Store;->$r8$clinit:I

    const/4 v4, 0x2

    .line 1541
    invoke-static {v2, v4}, Landroid/util/Base64;->decode(Ljava/lang/String;I)[B

    move-result-object v2

    .line 123
    invoke-static {p1, v2}, Lcom/etherealnymph/courseflow/PrivateVault;->derive(Ljava/lang/String;[B)Ljavax/crypto/spec/SecretKeySpec;

    move-result-object v2

    .line 124
    iget-object p2, p2, Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;->notes:Ljava/util/ArrayList;

    invoke-virtual {p2}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object p2

    :goto_4b
    invoke-interface {p2}, Ljava/util/Iterator;->hasNext()Z

    move-result v4

    if-eqz v4, :cond_61

    invoke-interface {p2}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v4

    check-cast v4, Lcom/etherealnymph/courseflow/PrivateVault$Secret;

    .line 125
    iget-object v5, v1, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-static {v4, v2}, Lcom/etherealnymph/courseflow/PrivateVault;->encrypt(Lcom/etherealnymph/courseflow/PrivateVault$Secret;Ljavax/crypto/SecretKey;)Lcom/etherealnymph/courseflow/Store$PrivateNote;

    move-result-object v4

    invoke-virtual {v5, v4}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_4b

    .line 753
    :cond_61
    iget-object p2, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iput-object v1, p2, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 754
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 755
    invoke-static {v1, p1}, Lcom/etherealnymph/courseflow/PrivateVault;->unlock(Lcom/etherealnymph/courseflow/Store$Vault;Ljava/lang/String;)Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;

    move-result-object p1

    iput-object p1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->vault:Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;

    if-nez p1, :cond_76

    const-string p0, "\u65b0\u5bc6\u7801\u9a8c\u8bc1\u5931\u8d25"

    .line 757
    invoke-static {v3, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto :goto_98

    .line 760
    :cond_76
    invoke-virtual {p3}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 761
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/NotesScreen;->rebuildAll()V

    const-string p0, "\u5bc6\u7801\u5df2\u66f4\u65b0"

    .line 762
    invoke-static {v3, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V
    :try_end_81
    .catch Ljava/lang/Exception; {:try_start_2e .. :try_end_81} :catch_82

    goto :goto_98

    :catch_82
    move-exception p0

    .line 764
    invoke-virtual {p0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object p0

    new-instance p1, Ljava/lang/StringBuilder;

    const-string p2, "\u4fee\u6539\u5931\u8d25\uff1a"

    invoke-direct {p1, p2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    invoke-static {v3, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    :goto_98
    return-void
.end method

.method public static synthetic $r8$lambda$dKYt0YeSfyI0Gm590T9EjwsFP7A(Lcom/etherealnymph/courseflow/NotesScreen;)V
    .registers 2

    .line 129
    iget-boolean v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->privateTab:Z

    if-nez v0, :cond_e

    const/4 v0, 0x1

    .line 130
    iput-boolean v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->privateTab:Z

    const-string v0, ""

    .line 131
    iput-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->query:Ljava/lang/String;

    .line 132
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/NotesScreen;->rebuildAll()V

    :cond_e
    return-void
.end method

.method public static synthetic $r8$lambda$fvbjD-so-zgZqbj_YqNNoOEoa7U(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 3

    .line 608
    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->privateSheet:Lcom/etherealnymph/courseflow/Sheet;

    if-ne v0, p1, :cond_7

    const/4 p1, 0x0

    .line 608
    iput-object p1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->privateSheet:Lcom/etherealnymph/courseflow/Sheet;

    :cond_7
    return-void
.end method

.method public static synthetic $r8$lambda$gpW5Z8MbP1vRLHNG5JrCXaErAks(Lcom/etherealnymph/courseflow/NotesScreen;Ljava/lang/String;Lcom/etherealnymph/courseflow/PrivateVault$Secret;)Z
    .registers 3

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 540
    iget-object p0, p2, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->title:Ljava/lang/String;

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/NotesScreen;->matches(Ljava/lang/String;Ljava/lang/String;)Z

    move-result p0

    if-nez p0, :cond_15

    iget-object p0, p2, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->body:Ljava/lang/String;

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/NotesScreen;->matches(Ljava/lang/String;Ljava/lang/String;)Z

    move-result p0

    if-nez p0, :cond_15

    const/4 p0, 0x1

    goto :goto_16

    :cond_15
    const/4 p0, 0x0

    :goto_16
    return p0
.end method

.method public static synthetic $r8$lambda$hv1KKKQ64PXs1UBN2BV2XSe-In4(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 685
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 686
    iget-object p0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->importNotes()V

    return-void
.end method

.method public static $r8$lambda$jAJQk6dePcpsFAV8vAbgyIaPJqQ(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 10

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 702
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 733
    new-instance p1, Lcom/etherealnymph/courseflow/Sheet;

    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object v1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v2, "\u4fee\u6539\u79c1\u5bc6\u5bc6\u7801"

    const-string v3, "\u6240\u6709\u79c1\u5bc6\u7b14\u8bb0\u5c06\u7528\u65b0\u5bc6\u7801\u91cd\u65b0\u52a0\u5bc6"

    invoke-direct {p1, v0, v1, v2, v3}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    const-string v2, "\u65b0\u5bc6\u7801\uff08\u81f3\u5c11 4 \u4f4d\uff09"

    .line 734
    invoke-static {v0, v2, v1}, Lcom/etherealnymph/courseflow/Ui;->passwordInput(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;

    move-result-object v2

    const-string v3, "\u518d\u6b21\u8f93\u5165\u65b0\u5bc6\u7801"

    .line 735
    invoke-static {v0, v3, v1}, Lcom/etherealnymph/courseflow/Ui;->passwordInput(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;

    move-result-object v3

    const-string v4, "\u65b0\u5bc6\u7801"

    .line 736
    invoke-virtual {p1, v4}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 737
    invoke-virtual {p1, v2}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const/16 v4, 0x8

    .line 738
    invoke-static {v0, v4}, Lcom/etherealnymph/courseflow/Ui;->spacer(Lcom/etherealnymph/courseflow/MainActivity;I)Landroid/view/View;

    move-result-object v4

    invoke-virtual {p1, v4}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 739
    invoke-virtual {p1, v3}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v4, "\u91cd\u65b0\u52a0\u5bc6\u5e76\u4fdd\u5b58"

    .line 740
    invoke-static {v0, v4, v1}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v6

    .line 741
    new-instance v7, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;

    const/4 v5, 0x2

    move-object v0, v7

    move-object v1, p0

    move-object v4, p1

    invoke-direct/range {v0 .. v5}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v6, v7}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 767
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->footer()Landroid/widget/LinearLayout;

    move-result-object p0

    invoke-virtual {p0, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 768
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method public static synthetic $r8$lambda$kg_DxnJAlaqImZ66D77rz2SVNtA(Lcom/etherealnymph/courseflow/NotesScreen;)V
    .registers 2

    const/4 v0, 0x0

    .line 88
    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/NotesScreen;->editPrivate(Lcom/etherealnymph/courseflow/PrivateVault$Secret;)V

    return-void
.end method

.method public static synthetic $r8$lambda$lszU8Ej7RiQ9oKcdyuDZRka884M(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/PrivateVault$Secret;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 11

    .line 662
    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 662
    iget-object v1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v2, "\u5220\u9664\u8fd9\u6761\u79c1\u5bc6\u7b14\u8bb0\uff1f"

    const-string v3, "\u5220\u9664\u540e\u65e0\u6cd5\u6062\u590d\u3002"

    const-string v4, "\u5220\u9664"

    const/4 v5, 0x1

    new-instance v6, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda10;

    const/4 v7, 0x1

    invoke-direct {v6, p0, p1, p2, v7}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda10;-><init>(Lcom/etherealnymph/courseflow/MainActivity$Screen;Ljava/lang/Object;Lcom/etherealnymph/courseflow/Sheet;I)V

    invoke-static/range {v0 .. v6}, Lcom/etherealnymph/courseflow/Sheet;->confirm(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    return-void
.end method

.method public static $r8$lambda$pGBX3hbuwSg7TudFHdpHH0KE_-M(Lcom/etherealnymph/courseflow/NotesScreen;)V
    .registers 8

    .line 523
    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object v1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v2, "\u91cd\u7f6e\u79c1\u5bc6\u7a7a\u95f4\uff1f"

    const-string v3, "\u8fd9\u4f1a\u6c38\u4e45\u5220\u9664\u6240\u6709\u79c1\u5bc6\u7b14\u8bb0\uff0c\u4e14\u65e0\u6cd5\u6062\u590d\u3002\u666e\u901a\u7b14\u8bb0\u4e0e\u5f85\u529e\u4e0d\u53d7\u5f71\u54cd\u3002"

    const-string v4, "\u6c38\u4e45\u5220\u9664"

    const/4 v5, 0x1

    new-instance v6, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda3;

    invoke-direct {v6, p0}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;)V

    invoke-static/range {v0 .. v6}, Lcom/etherealnymph/courseflow/Sheet;->confirm(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    return-void
.end method

.method public static $r8$lambda$qwe13nJZ0IZ3ySHffh5yy_MvZpY(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 9

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 718
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 523
    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object v1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v2, "\u91cd\u7f6e\u79c1\u5bc6\u7a7a\u95f4\uff1f"

    const-string v3, "\u8fd9\u4f1a\u6c38\u4e45\u5220\u9664\u6240\u6709\u79c1\u5bc6\u7b14\u8bb0\uff0c\u4e14\u65e0\u6cd5\u6062\u590d\u3002\u666e\u901a\u7b14\u8bb0\u4e0e\u5f85\u529e\u4e0d\u53d7\u5f71\u54cd\u3002"

    const-string v4, "\u6c38\u4e45\u5220\u9664"

    const/4 v5, 0x1

    new-instance v6, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda3;

    invoke-direct {v6, p0}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;)V

    invoke-static/range {v0 .. v6}, Lcom/etherealnymph/courseflow/Sheet;->confirm(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    return-void
.end method

.method public static synthetic $r8$lambda$saMan03bjgXlyIGiNt7RwfBodSE(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 713
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 714
    iget-object p0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->exportNotes()V

    return-void
.end method

.method public static synthetic $r8$lambda$txo-4GUAxAkz1-UfDznwbLN5SuU(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 690
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 691
    iget-object p0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->exportNotes()V

    return-void
.end method

.method public static synthetic $r8$lambda$tz2F0zmMaWDBLbvtxZOVzLuD5y4(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Store$Note;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 7

    .line 393
    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->store:Lcom/etherealnymph/courseflow/Store;

    .line 393
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    new-instance v2, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda11;

    const/4 v3, 0x2

    invoke-direct {v2, v3, p1}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda11;-><init>(ILjava/lang/Object;)V

    invoke-virtual {v1, v2}, Ljava/util/ArrayList;->removeIf(Ljava/util/function/Predicate;)Z

    .line 394
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 395
    invoke-virtual {p2}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 396
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/NotesScreen;->rebuildAll()V

    return-void
.end method

.method public static synthetic $r8$lambda$ugzKlyQzww0GHVWBMNVR1Dg5BhQ(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Store$Note;)V
    .registers 2

    .line 280
    invoke-direct {p0, p1}, Lcom/etherealnymph/courseflow/NotesScreen;->editNote(Lcom/etherealnymph/courseflow/Store$Note;)V

    return-void
.end method

.method public static synthetic $r8$lambda$wU89CEXPqGYVb09SeSDiJg7w6Xs(Lcom/etherealnymph/courseflow/NotesScreen;Landroid/widget/EditText;Landroid/widget/EditText;)V
    .registers 6

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 441
    invoke-virtual {p1}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object p1

    .line 442
    invoke-virtual {p2}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p2

    invoke-virtual {p2}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object p2

    .line 443
    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result v0

    const/4 v1, 0x4

    iget-object v2, p0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    if-ge v0, v1, :cond_22

    const-string p0, "\u5bc6\u7801\u81f3\u5c11\u9700\u8981 4 \u4f4d"

    .line 444
    invoke-static {v2, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto :goto_6f

    .line 447
    :cond_22
    invoke-virtual {p1, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p2

    if-nez p2, :cond_2e

    const-string p0, "\u4e24\u6b21\u8f93\u5165\u7684\u5bc6\u7801\u4e0d\u4e00\u81f4"

    .line 448
    invoke-static {v2, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto :goto_6f

    .line 452
    :cond_2e
    :try_start_2e
    invoke-static {p1}, Lcom/etherealnymph/courseflow/PrivateVault;->create(Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Vault;

    move-result-object p2

    .line 453
    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->store:Lcom/etherealnymph/courseflow/Store;

    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iput-object p2, v1, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 454
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 455
    invoke-static {p2, p1}, Lcom/etherealnymph/courseflow/PrivateVault;->unlock(Lcom/etherealnymph/courseflow/Store$Vault;Ljava/lang/String;)Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;

    move-result-object p1

    iput-object p1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->vault:Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;

    if-nez p1, :cond_49

    const-string p1, "\u521b\u5efa\u5931\u8d25\uff0c\u8bf7\u91cd\u8bd5"

    .line 457
    invoke-static {v2, p1}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto :goto_6f

    :cond_49
    const/4 p1, 0x1

    .line 460
    iput-boolean p1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->unlocked:Z

    .line 461
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/NotesScreen;->rebuildAll()V

    const-string p1, "\u79c1\u5bc6\u7a7a\u95f4\u5df2\u521b\u5efa"

    .line 462
    invoke-static {v2, p1}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V
    :try_end_54
    .catch Ljava/lang/Exception; {:try_start_2e .. :try_end_54} :catch_55

    goto :goto_6f

    :catch_55
    move-exception p1

    .line 464
    invoke-virtual {p1}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object p1

    new-instance p2, Ljava/lang/StringBuilder;

    const-string v0, "\u7cfb\u7edf\u52a0\u5bc6\u7ec4\u4ef6\u4e0d\u53ef\u7528\uff1a"

    invoke-direct {p2, v0}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p2, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    iget-object p0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string p2, "\u521b\u5efa\u5931\u8d25"

    invoke-static {v2, p0, p2, p1}, Lcom/etherealnymph/courseflow/Sheet;->alert(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    :goto_6f
    return-void
.end method

.method public static synthetic $r8$lambda$zYC2KUvVs7IKbZFKQSfqJc0EPqA(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/PrivateVault$Secret;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 7

    .line 664
    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->store:Lcom/etherealnymph/courseflow/Store;

    .line 664
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    new-instance v2, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda8;

    const/4 v3, 0x0

    invoke-direct {v2, p1, v3}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda8;-><init>(Lcom/etherealnymph/courseflow/PrivateVault$Secret;I)V

    invoke-virtual {v1, v2}, Ljava/util/ArrayList;->removeIf(Ljava/util/function/Predicate;)Z

    .line 665
    iget-object v1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->vault:Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;->notes:Ljava/util/ArrayList;

    new-instance v2, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda8;

    const/4 v3, 0x1

    invoke-direct {v2, p1, v3}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda8;-><init>(Lcom/etherealnymph/courseflow/PrivateVault$Secret;I)V

    invoke-virtual {v1, v2}, Ljava/util/ArrayList;->removeIf(Ljava/util/function/Predicate;)Z

    .line 666
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 667
    invoke-virtual {p2}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 668
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/NotesScreen;->rebuildAll()V

    return-void
.end method

.method static bridge synthetic -$$Nest$fputquery(Lcom/etherealnymph/courseflow/NotesScreen;Ljava/lang/String;)V
    .registers 2

    iput-object p1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->query:Ljava/lang/String;

    return-void
.end method

.method static bridge synthetic -$$Nest$mrenderListOnly(Lcom/etherealnymph/courseflow/NotesScreen;)V
    .registers 1

    invoke-direct {p0}, Lcom/etherealnymph/courseflow/NotesScreen;->renderListOnly()V

    return-void
.end method

.method public constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;)V
    .registers 3

    .line 39
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    const-string v0, ""

    .line 32
    iput-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->query:Ljava/lang/String;

    .line 40
    iput-object p1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 41
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->store:Lcom/etherealnymph/courseflow/Store;

    .line 42
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/MainActivity;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    .line 43
    iget-boolean v0, p1, Lcom/etherealnymph/courseflow/MainActivity;->notesOpenPrivate:Z

    if-eqz v0, :cond_1f

    const/4 v0, 0x1

    .line 44
    iput-boolean v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->privateTab:Z

    const/4 p0, 0x0

    .line 45
    iput-boolean p0, p1, Lcom/etherealnymph/courseflow/MainActivity;->notesOpenPrivate:Z

    :cond_1f
    return-void
.end method

.method private editNote(Lcom/etherealnymph/courseflow/Store$Note;)V
    .registers 23

    move-object/from16 v10, p0

    move-object/from16 v0, p1

    const/4 v1, 0x1

    const/4 v6, 0x0

    if-nez v0, :cond_a

    move v11, v1

    goto :goto_b

    :cond_a
    move v11, v6

    .line 286
    :goto_b
    new-instance v12, Lcom/etherealnymph/courseflow/Store$Note;

    invoke-direct {v12}, Lcom/etherealnymph/courseflow/Store$Note;-><init>()V

    if-eqz v11, :cond_33

    const-string v0, "note"

    .line 288
    invoke-static {v0}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    iput-object v0, v12, Lcom/etherealnymph/courseflow/Store$Note;->id:Ljava/lang/String;

    .line 289
    sget-object v0, Lcom/etherealnymph/courseflow/Palette;->NOTE_COLORS:[I

    iget-object v2, v10, Lcom/etherealnymph/courseflow/NotesScreen;->store:Lcom/etherealnymph/courseflow/Store;

    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    invoke-virtual {v2}, Ljava/util/ArrayList;->size()I

    move-result v2

    rem-int/lit8 v2, v2, 0x6

    aget v0, v0, v2

    iput v0, v12, Lcom/etherealnymph/courseflow/Store$Note;->color:I

    .line 290
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v2

    iput-wide v2, v12, Lcom/etherealnymph/courseflow/Store$Note;->createdAt:J

    goto :goto_58

    .line 292
    :cond_33
    iget-object v2, v0, Lcom/etherealnymph/courseflow/Store$Note;->id:Ljava/lang/String;

    iput-object v2, v12, Lcom/etherealnymph/courseflow/Store$Note;->id:Ljava/lang/String;

    .line 293
    iget-object v2, v0, Lcom/etherealnymph/courseflow/Store$Note;->title:Ljava/lang/String;

    iput-object v2, v12, Lcom/etherealnymph/courseflow/Store$Note;->title:Ljava/lang/String;

    .line 294
    iget-object v2, v0, Lcom/etherealnymph/courseflow/Store$Note;->body:Ljava/lang/String;

    iput-object v2, v12, Lcom/etherealnymph/courseflow/Store$Note;->body:Ljava/lang/String;

    .line 295
    iget v2, v0, Lcom/etherealnymph/courseflow/Store$Note;->color:I

    iput v2, v12, Lcom/etherealnymph/courseflow/Store$Note;->color:I

    .line 296
    iget-boolean v2, v0, Lcom/etherealnymph/courseflow/Store$Note;->pinned:Z

    iput-boolean v2, v12, Lcom/etherealnymph/courseflow/Store$Note;->pinned:Z

    .line 297
    iget-wide v2, v0, Lcom/etherealnymph/courseflow/Store$Note;->createdAt:J

    iput-wide v2, v12, Lcom/etherealnymph/courseflow/Store$Note;->createdAt:J

    .line 298
    iget-object v2, v0, Lcom/etherealnymph/courseflow/Store$Note;->attachments:Ljava/util/ArrayList;

    if-eqz v2, :cond_58

    .line 299
    new-instance v2, Ljava/util/ArrayList;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Note;->attachments:Ljava/util/ArrayList;

    invoke-direct {v2, v0}, Ljava/util/ArrayList;-><init>(Ljava/util/Collection;)V

    iput-object v2, v12, Lcom/etherealnymph/courseflow/Store$Note;->attachments:Ljava/util/ArrayList;

    .line 302
    :cond_58
    :goto_58
    new-instance v13, Lcom/etherealnymph/courseflow/Sheet;

    if-eqz v11, :cond_5f

    const-string v0, "\u65b0\u5efa\u7b14\u8bb0"

    goto :goto_61

    :cond_5f
    const-string v0, "\u7f16\u8f91\u7b14\u8bb0"

    :goto_61
    iget-object v14, v10, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object v15, v10, Lcom/etherealnymph/courseflow/NotesScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v2, "\u652f\u6301\u7b80\u6613\u683c\u5f0f\u6807\u8bb0\u3001\u56fe\u7247\u3001\u5f55\u97f3\u4e0e\u6587\u4ef6"

    invoke-direct {v13, v14, v15, v0, v2}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    const-string v0, "\u6807\u9898"

    .line 304
    invoke-static {v14, v0, v15}, Lcom/etherealnymph/courseflow/Ui;->input(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;

    move-result-object v7

    .line 305
    iget-object v2, v12, Lcom/etherealnymph/courseflow/Store$Note;->title:Ljava/lang/String;

    invoke-virtual {v7, v2}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 306
    invoke-virtual {v13, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 307
    invoke-virtual {v13, v7}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 308
    new-instance v8, Lcom/etherealnymph/courseflow/RichEditText;

    iget-object v0, v12, Lcom/etherealnymph/courseflow/Store$Note;->attachments:Ljava/util/ArrayList;

    invoke-direct {v8, v14, v15, v0}, Lcom/etherealnymph/courseflow/RichEditText;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Ljava/util/ArrayList;)V

    const-string v0, "\u5199\u70b9\u4ec0\u4e48\u2026 \u9009\u4e2d\u6587\u5b57\u540e\u7528\u5de5\u5177\u680f\u52a0\u7c97\u3001\u9ad8\u4eae\u3001\u6539\u989c\u8272"

    .line 309
    invoke-virtual {v8, v0}, Landroid/widget/TextView;->setHint(Ljava/lang/CharSequence;)V

    const/high16 v0, 0x43200000    # 160.0f

    .line 310
    invoke-static {v14, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    invoke-virtual {v8, v0}, Landroid/widget/TextView;->setMinHeight(I)V

    .line 311
    iget-object v0, v12, Lcom/etherealnymph/courseflow/Store$Note;->body:Ljava/lang/String;

    invoke-virtual {v8, v0}, Lcom/etherealnymph/courseflow/RichEditText;->setMarkup(Ljava/lang/String;)V

    .line 312
    new-instance v9, Lcom/etherealnymph/courseflow/RichEditorHelper;

    iget-object v0, v12, Lcom/etherealnymph/courseflow/Store$Note;->attachments:Ljava/util/ArrayList;

    invoke-direct {v9, v14, v8, v0}, Lcom/etherealnymph/courseflow/RichEditorHelper;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/RichEditText;Ljava/util/ArrayList;)V

    const-string v0, "\u6b63\u6587"

    .line 313
    invoke-virtual {v13, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 314
    invoke-virtual {v9}, Lcom/etherealnymph/courseflow/RichEditorHelper;->toolbar()Landroid/widget/LinearLayout;

    move-result-object v0

    invoke-virtual {v13, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 315
    invoke-virtual {v13, v8}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 316
    invoke-virtual {v9}, Lcom/etherealnymph/courseflow/RichEditorHelper;->strip()Landroid/widget/LinearLayout;

    move-result-object v0

    invoke-virtual {v13, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 317
    invoke-virtual {v9}, Lcom/etherealnymph/courseflow/RichEditorHelper;->preview()Landroid/widget/LinearLayout;

    move-result-object v0

    invoke-virtual {v13, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v0, "\u989c\u8272"

    .line 319
    invoke-virtual {v13, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 320
    invoke-static {v14}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    .line 321
    invoke-virtual {v13, v2}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    new-array v5, v1, [Z

    .line 322
    iget-boolean v0, v12, Lcom/etherealnymph/courseflow/Store$Note;->pinned:Z

    aput-boolean v0, v5, v6

    .line 323
    iget v0, v12, Lcom/etherealnymph/courseflow/Store$Note;->color:I

    filled-new-array {v0}, [I

    move-result-object v16

    new-array v4, v1, [Ljava/lang/Runnable;

    .line 325
    new-instance v17, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;

    const/16 v18, 0x1

    move-object/from16 v0, v17

    move-object/from16 v1, p0

    move-object/from16 v3, v16

    move-object/from16 v19, v4

    move-object/from16 v20, v5

    move/from16 v5, v18

    invoke-direct/range {v0 .. v5}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    aput-object v17, v19, v6

    .line 347
    invoke-virtual/range {v17 .. v17}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;->run()V

    .line 349
    invoke-static {v14}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v0

    const/high16 v1, 0x41400000    # 12.0f

    .line 350
    invoke-static {v14, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    invoke-virtual {v0, v6, v1, v6, v6}, Landroid/view/View;->setPadding(IIII)V

    .line 351
    iget v1, v15, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const-string v2, "\u7f6e\u9876\u8fd9\u6761\u7b14\u8bb0"

    const/high16 v3, 0x41500000    # 13.0f

    invoke-static {v14, v2, v3, v1, v6}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v1

    const/4 v2, -0x2

    const/high16 v3, 0x3f800000    # 1.0f

    .line 0
    invoke-static {v6, v2, v3, v0, v1}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(IIFLandroid/widget/LinearLayout;Landroid/widget/TextView;)V

    const-string v1, "\u7f6e\u9876"

    move-object/from16 v5, v20

    aget-boolean v2, v5, v6

    .line 353
    invoke-static {v14, v1, v15, v2}, Lcom/etherealnymph/courseflow/Ui;->chip(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/TextView;

    move-result-object v1

    .line 354
    new-instance v2, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;

    const/4 v3, 0x7

    invoke-direct {v2, v10, v5, v1, v3}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v1, v2}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 358
    invoke-virtual {v0, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 359
    invoke-virtual {v13, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    if-eqz v11, :cond_126

    const-string v0, "\u4fdd\u5b58\u7b14\u8bb0"

    goto :goto_128

    :cond_126
    const-string v0, "\u4fdd\u5b58\u4fee\u6539"

    .line 361
    :goto_128
    invoke-static {v14, v0, v15}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v6

    .line 362
    new-instance v4, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;

    move-object v0, v4

    move-object/from16 v1, p0

    move-object v2, v7

    move-object v3, v8

    move-object v8, v4

    move-object v4, v9

    move-object v7, v5

    move-object v5, v12

    move-object v9, v6

    move-object/from16 v6, v16

    move-object v10, v8

    move v8, v11

    move-object/from16 v16, v12

    move-object v12, v9

    move-object v9, v13

    invoke-direct/range {v0 .. v9}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;Landroid/widget/EditText;Lcom/etherealnymph/courseflow/RichEditText;Lcom/etherealnymph/courseflow/RichEditorHelper;Lcom/etherealnymph/courseflow/Store$Note;[I[ZZLcom/etherealnymph/courseflow/Sheet;)V

    invoke-virtual {v12, v10}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    if-nez v11, :cond_16f

    const-string v0, "\u5220\u9664\u7b14\u8bb0"

    .line 390
    invoke-static {v14, v0, v15}, Lcom/etherealnymph/courseflow/Ui;->dangerButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v0

    .line 391
    new-instance v1, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;

    const/16 v2, 0x8

    move-object/from16 v3, p0

    move-object/from16 v4, v16

    invoke-direct {v1, v3, v4, v13, v2}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    const-string v1, "\u53d6\u6d88"

    .line 398
    invoke-static {v14, v1, v15}, Lcom/etherealnymph/courseflow/Ui;->secondaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v1

    .line 399
    new-instance v2, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda0;

    const/4 v3, 0x3

    invoke-direct {v2, v13, v3}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/Sheet;I)V

    invoke-virtual {v1, v2}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 400
    invoke-virtual {v13, v0, v12}, Lcom/etherealnymph/courseflow/Sheet;->actions(Landroid/widget/TextView;Landroid/widget/TextView;)V

    goto :goto_176

    .line 402
    :cond_16f
    invoke-virtual {v13}, Lcom/etherealnymph/courseflow/Sheet;->footer()Landroid/widget/LinearLayout;

    move-result-object v0

    invoke-virtual {v0, v12}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 404
    :goto_176
    invoke-virtual {v13}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method private editPrivate(Lcom/etherealnymph/courseflow/PrivateVault$Secret;)V
    .registers 16

    .line 595
    iget-boolean v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->unlocked:Z

    if-eqz v0, :cond_c8

    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->vault:Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;

    if-nez v0, :cond_a

    goto/16 :goto_c8

    :cond_a
    if-nez p1, :cond_e

    const/4 v0, 0x1

    goto :goto_f

    :cond_e
    const/4 v0, 0x0

    :goto_f
    if-eqz v0, :cond_16

    .line 597
    new-instance p1, Lcom/etherealnymph/courseflow/PrivateVault$Secret;

    invoke-direct {p1}, Lcom/etherealnymph/courseflow/PrivateVault$Secret;-><init>()V

    :cond_16
    if-eqz v0, :cond_26

    const-string v1, "secret"

    .line 599
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    iput-object v1, p1, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->id:Ljava/lang/String;

    .line 600
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v1

    iput-wide v1, p1, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->updatedAt:J

    .line 602
    :cond_26
    new-instance v9, Lcom/etherealnymph/courseflow/Sheet;

    if-eqz v0, :cond_2d

    const-string v1, "\u65b0\u5efa\u79c1\u5bc6\u7b14\u8bb0"

    goto :goto_2f

    :cond_2d
    const-string v1, "\u7f16\u8f91\u79c1\u5bc6\u7b14\u8bb0"

    :goto_2f
    iget-object v10, p0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object v11, p0, Lcom/etherealnymph/courseflow/NotesScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v2, "\u4fdd\u5b58\u65f6\u4f7f\u7528 AES-256-GCM \u52a0\u5bc6"

    invoke-direct {v9, v10, v11, v1, v2}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    .line 604
    iput-object v9, p0, Lcom/etherealnymph/courseflow/NotesScreen;->privateSheet:Lcom/etherealnymph/courseflow/Sheet;

    .line 607
    invoke-virtual {v9}, Lcom/etherealnymph/courseflow/Sheet;->dialog()Landroid/app/Dialog;

    move-result-object v1

    new-instance v2, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda5;

    invoke-direct {v2, p0, v9}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda5;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    invoke-virtual {v1, v2}, Landroid/app/Dialog;->setOnDismissListener(Landroid/content/DialogInterface$OnDismissListener;)V

    const-string v1, "\u6807\u9898"

    .line 611
    invoke-static {v10, v1, v11}, Lcom/etherealnymph/courseflow/Ui;->input(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;

    move-result-object v3

    .line 612
    iget-object v2, p1, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->title:Ljava/lang/String;

    invoke-virtual {v3, v2}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 613
    invoke-virtual {v9, v1}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 614
    invoke-virtual {v9, v3}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 615
    new-instance v4, Lcom/etherealnymph/courseflow/RichEditText;

    iget-object v1, p1, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->attachments:Ljava/util/ArrayList;

    invoke-direct {v4, v10, v11, v1}, Lcom/etherealnymph/courseflow/RichEditText;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Ljava/util/ArrayList;)V

    const-string v1, "\u5199\u70b9\u4ec0\u4e48\u2026 \u9009\u4e2d\u6587\u5b57\u540e\u7528\u5de5\u5177\u680f\u52a0\u7c97\u3001\u9ad8\u4eae\u3001\u6539\u989c\u8272"

    .line 616
    invoke-virtual {v4, v1}, Landroid/widget/TextView;->setHint(Ljava/lang/CharSequence;)V

    const/high16 v1, 0x43200000    # 160.0f

    .line 617
    invoke-static {v10, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    invoke-virtual {v4, v1}, Landroid/widget/TextView;->setMinHeight(I)V

    .line 618
    iget-object v1, p1, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->body:Ljava/lang/String;

    invoke-virtual {v4, v1}, Lcom/etherealnymph/courseflow/RichEditText;->setMarkup(Ljava/lang/String;)V

    .line 619
    new-instance v5, Lcom/etherealnymph/courseflow/RichEditorHelper;

    iget-object v1, p1, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->attachments:Ljava/util/ArrayList;

    invoke-direct {v5, v10, v4, v1}, Lcom/etherealnymph/courseflow/RichEditorHelper;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/RichEditText;Ljava/util/ArrayList;)V

    const-string v1, "\u6b63\u6587"

    .line 620
    invoke-virtual {v9, v1}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 621
    invoke-virtual {v5}, Lcom/etherealnymph/courseflow/RichEditorHelper;->toolbar()Landroid/widget/LinearLayout;

    move-result-object v1

    invoke-virtual {v9, v1}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 622
    invoke-virtual {v9, v4}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 623
    invoke-virtual {v5}, Lcom/etherealnymph/courseflow/RichEditorHelper;->strip()Landroid/widget/LinearLayout;

    move-result-object v1

    invoke-virtual {v9, v1}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 624
    invoke-virtual {v5}, Lcom/etherealnymph/courseflow/RichEditorHelper;->preview()Landroid/widget/LinearLayout;

    move-result-object v1

    invoke-virtual {v9, v1}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v1, "\u52a0\u5bc6\u4fdd\u5b58"

    .line 626
    invoke-static {v10, v1, v11}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v12

    .line 627
    new-instance v13, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;

    move-object v1, v13

    move-object v2, p0

    move-object v6, p1

    move v7, v0

    move-object v8, v9

    invoke-direct/range {v1 .. v8}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;Landroid/widget/EditText;Lcom/etherealnymph/courseflow/RichEditText;Lcom/etherealnymph/courseflow/RichEditorHelper;Lcom/etherealnymph/courseflow/PrivateVault$Secret;ZLcom/etherealnymph/courseflow/Sheet;)V

    invoke-virtual {v12, v13}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    if-nez v0, :cond_be

    const-string v0, "\u5220\u9664"

    .line 661
    invoke-static {v10, v0, v11}, Lcom/etherealnymph/courseflow/Ui;->dangerButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v0

    .line 662
    new-instance v1, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;

    const/16 v2, 0x9

    invoke-direct {v1, p0, p1, v9, v2}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 670
    invoke-virtual {v9, v0, v12}, Lcom/etherealnymph/courseflow/Sheet;->actions(Landroid/widget/TextView;Landroid/widget/TextView;)V

    goto :goto_c5

    .line 672
    :cond_be
    invoke-virtual {v9}, Lcom/etherealnymph/courseflow/Sheet;->footer()Landroid/widget/LinearLayout;

    move-result-object p0

    invoke-virtual {p0, v12}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 674
    :goto_c5
    invoke-virtual {v9}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    :cond_c8
    :goto_c8
    return-void
.end method

.method private listScroll()Landroid/widget/ScrollView;
    .registers 8

    .line 202
    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Ui;->screenScroll(Lcom/etherealnymph/courseflow/MainActivity;)Landroid/widget/ScrollView;

    move-result-object v1

    .line 203
    invoke-static {v0}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    const/high16 v3, 0x41a00000    # 20.0f

    .line 204
    invoke-static {v0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    const/high16 v5, 0x40800000    # 4.0f

    invoke-static {v0, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {v0, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    const/high16 v6, 0x41e00000    # 28.0f

    invoke-static {v0, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    invoke-virtual {v2, v4, v5, v3, v0}, Landroid/view/View;->setPadding(IIII)V

    .line 205
    iput-object v2, p0, Lcom/etherealnymph/courseflow/NotesScreen;->listHost:Landroid/widget/LinearLayout;

    .line 206
    invoke-virtual {v1, v2}, Landroid/widget/ScrollView;->addView(Landroid/view/View;)V

    return-object v1
.end method

.method private static matches(Ljava/lang/String;Ljava/lang/String;)Z
    .registers 3

    if-eqz p0, :cond_10

    .line 792
    sget-object v0, Ljava/util/Locale;->ROOT:Ljava/util/Locale;

    invoke-virtual {p0, v0}, Ljava/lang/String;->toLowerCase(Ljava/util/Locale;)Ljava/lang/String;

    move-result-object p0

    invoke-virtual {p0, p1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result p0

    if-eqz p0, :cond_10

    const/4 p0, 0x1

    goto :goto_11

    :cond_10
    const/4 p0, 0x0

    :goto_11
    return p0
.end method

.method private rebuildAll()V
    .registers 18

    move-object/from16 v0, p0

    .line 57
    iget-object v1, v0, Lcom/etherealnymph/courseflow/NotesScreen;->root:Landroid/widget/LinearLayout;

    if-nez v1, :cond_7

    return-void

    .line 58
    :cond_7
    invoke-virtual {v1}, Landroid/view/ViewGroup;->removeAllViews()V

    .line 59
    iget-object v1, v0, Lcom/etherealnymph/courseflow/NotesScreen;->root:Landroid/widget/LinearLayout;

    .line 70
    iget-object v2, v0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v3

    const/high16 v4, 0x41a00000    # 20.0f

    .line 71
    invoke-static {v2, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    const/high16 v6, 0x41000000    # 8.0f

    invoke-static {v2, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-static {v2, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    const/4 v9, 0x0

    invoke-virtual {v3, v5, v7, v8, v9}, Landroid/view/View;->setPadding(IIII)V

    .line 72
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v5

    .line 73
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v7

    .line 74
    iget-boolean v8, v0, Lcom/etherealnymph/courseflow/NotesScreen;->privateTab:Z

    if-eqz v8, :cond_35

    const-string v8, "\u79c1\u5bc6"

    goto :goto_37

    :cond_35
    const-string v8, "\u7b14\u8bb0"

    :goto_37
    iget-object v10, v0, Lcom/etherealnymph/courseflow/NotesScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-static {v2, v8, v10}, Lcom/etherealnymph/courseflow/Ui;->eyebrow(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v8

    invoke-virtual {v7, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 75
    iget-boolean v8, v0, Lcom/etherealnymph/courseflow/NotesScreen;->privateTab:Z

    iget-object v11, v0, Lcom/etherealnymph/courseflow/NotesScreen;->store:Lcom/etherealnymph/courseflow/Store;

    if-eqz v8, :cond_59

    .line 76
    iget-object v8, v11, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v8, v8, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    if-nez v8, :cond_4f

    const-string v8, "\u5c1a\u672a\u8bbe\u7f6e\u5bc6\u7801"

    goto :goto_82

    .line 77
    :cond_4f
    iget-boolean v8, v0, Lcom/etherealnymph/courseflow/NotesScreen;->unlocked:Z

    if-eqz v8, :cond_56

    const-string v8, "\u5df2\u89e3\u9501 \u00b7 \u79bb\u5f00\u9875\u9762\u4f1a\u81ea\u52a8\u9501\u5b9a"

    goto :goto_82

    :cond_56
    const-string v8, "\u5df2\u52a0\u5bc6 \u00b7 \u9700\u8981\u5bc6\u7801\u624d\u80fd\u67e5\u770b"

    goto :goto_82

    .line 78
    :cond_59
    iget-object v8, v11, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v8, v8, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    invoke-virtual {v8}, Ljava/util/ArrayList;->size()I

    move-result v8

    iget-object v12, v11, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v12, v12, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {v12}, Ljava/util/ArrayList;->size()I

    move-result v12

    new-instance v13, Ljava/lang/StringBuilder;

    invoke-direct {v13}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v13, v8}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v8, " \u6761\u7b14\u8bb0 \u00b7 "

    invoke-virtual {v13, v8}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v13, v12}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v8, " \u9879\u5f85\u529e"

    invoke-virtual {v13, v8}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v13}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v8

    :goto_82
    const/high16 v12, 0x41380000    # 11.5f

    .line 79
    iget v13, v10, Lcom/etherealnymph/courseflow/Palette;->faint:I

    invoke-static {v2, v8, v12, v13, v9}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v8

    const/high16 v14, 0x40000000    # 2.0f

    .line 80
    invoke-static {v2, v14}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-virtual {v8, v9, v14, v9, v9}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 81
    invoke-virtual {v7, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 82
    new-instance v8, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v14, -0x2

    const/high16 v15, 0x3f800000    # 1.0f

    invoke-direct {v8, v9, v14, v15}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v5, v7, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 85
    iget-boolean v7, v0, Lcom/etherealnymph/courseflow/NotesScreen;->privateTab:Z

    const/4 v8, 0x1

    iget v12, v10, Lcom/etherealnymph/courseflow/Palette;->primary:I

    const v6, 0x7f03001a

    if-eqz v7, :cond_c5

    iget-boolean v4, v0, Lcom/etherealnymph/courseflow/NotesScreen;->unlocked:Z

    if-eqz v4, :cond_c5

    .line 86
    invoke-static {v2, v6, v12, v10, v8}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v4

    const-string v6, "\u65b0\u5efa\u79c1\u5bc6\u7b14\u8bb0"

    .line 87
    invoke-virtual {v4, v6}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 88
    new-instance v6, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda2;

    const/4 v7, 0x3

    invoke-direct {v6, v0, v7}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;I)V

    invoke-virtual {v4, v6}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 89
    invoke-virtual {v5, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    goto :goto_dc

    :cond_c5
    if-nez v7, :cond_dc

    .line 91
    invoke-static {v2, v6, v12, v10, v8}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v4

    const-string v6, "\u65b0\u5efa\u7b14\u8bb0"

    .line 92
    invoke-virtual {v4, v6}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 93
    new-instance v6, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda2;

    const/4 v7, 0x4

    invoke-direct {v6, v0, v7}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;I)V

    invoke-virtual {v4, v6}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 94
    invoke-virtual {v5, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    :cond_dc
    :goto_dc
    const v4, 0x7f030015

    .line 96
    iget v6, v10, Lcom/etherealnymph/courseflow/Palette;->sub:I

    invoke-static {v2, v4, v6, v10, v9}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v4

    const-string v7, "\u7b14\u8bb0\u64cd\u4f5c"

    .line 97
    invoke-virtual {v4, v7}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 98
    new-instance v7, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda2;

    const/4 v9, 0x5

    invoke-direct {v7, v0, v9}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;I)V

    invoke-virtual {v4, v7}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 99
    invoke-virtual {v5, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 100
    new-instance v4, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v7, -0x1

    invoke-direct {v4, v7, v14}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v3, v5, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 59
    new-instance v4, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v4, v7, v14}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v1, v3, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 61
    iget-object v1, v0, Lcom/etherealnymph/courseflow/NotesScreen;->root:Landroid/widget/LinearLayout;

    .line 106
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v3

    .line 107
    iget v4, v10, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    const/high16 v5, 0x41600000    # 14.0f

    invoke-static {v2, v4, v5}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v4

    invoke-virtual {v3, v4}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v4, 0x40800000    # 4.0f

    .line 108
    invoke-static {v2, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-static {v2, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {v2, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-static {v2, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-virtual {v3, v9, v5, v7, v4}, Landroid/view/View;->setPadding(IIII)V

    .line 109
    iget-boolean v4, v0, Lcom/etherealnymph/courseflow/NotesScreen;->privateTab:Z

    iget v5, v10, Lcom/etherealnymph/courseflow/Palette;->ink:I

    if-eqz v4, :cond_135

    move v7, v13

    goto :goto_136

    :cond_135
    move v7, v5

    :goto_136
    xor-int/2addr v4, v8

    const-string v9, "\u6211\u7684\u7b14\u8bb0"

    const/high16 v14, 0x41500000    # 13.0f

    invoke-static {v2, v9, v14, v7, v4}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v4

    const/16 v7, 0x11

    .line 110
    invoke-virtual {v4, v7}, Landroid/widget/TextView;->setGravity(I)V

    .line 111
    iget-boolean v9, v0, Lcom/etherealnymph/courseflow/NotesScreen;->privateTab:Z

    const/high16 v14, 0x41300000    # 11.0f

    iget v8, v10, Lcom/etherealnymph/courseflow/Palette;->line:I

    iget v7, v10, Lcom/etherealnymph/courseflow/Palette;->surface:I

    if-nez v9, :cond_154

    invoke-static {v2, v7, v8, v15, v14}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v9

    const/4 v14, 0x0

    goto :goto_164

    .line 112
    :cond_154
    invoke-static {v2, v14}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    int-to-float v9, v9

    const/16 v14, 0xf

    invoke-static {v5, v14}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v15

    const/4 v14, 0x0

    invoke-static {v2, v14, v9, v15}, Lcom/etherealnymph/courseflow/Ui;->pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;

    move-result-object v9

    .line 111
    :goto_164
    invoke-virtual {v4, v9}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 113
    new-instance v9, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda2;

    const/4 v15, 0x1

    invoke-direct {v9, v0, v15}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;I)V

    invoke-virtual {v4, v9}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 120
    new-instance v9, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v15, 0x42100000    # 36.0f

    move/from16 v16, v13

    invoke-static {v2, v15}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v13

    const/high16 v15, 0x3f800000    # 1.0f

    invoke-direct {v9, v14, v13, v15}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v3, v4, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 122
    iget-object v4, v11, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v4, v4, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    if-nez v4, :cond_18a

    const/4 v4, 0x0

    goto :goto_190

    :cond_18a
    iget-object v4, v4, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v4}, Ljava/util/ArrayList;->size()I

    move-result v4

    .line 123
    :goto_190
    iget-boolean v9, v0, Lcom/etherealnymph/courseflow/NotesScreen;->privateTab:Z

    if-eqz v9, :cond_197

    const-string v4, "\u79c1\u5bc6\u7b14\u8bb0"

    goto :goto_1aa

    :cond_197
    if-lez v4, :cond_19e

    invoke-static {v4}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v4

    goto :goto_1a0

    :cond_19e
    const-string v4, "\u9501"

    :goto_1a0
    invoke-static {v4}, Ljava/lang/String;->valueOf(Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v4

    const-string v9, "\u79c1\u5bc6 \u00b7 "

    invoke-virtual {v9, v4}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    .line 124
    :goto_1aa
    iget-boolean v9, v0, Lcom/etherealnymph/courseflow/NotesScreen;->privateTab:Z

    if-eqz v9, :cond_1b0

    move v13, v5

    goto :goto_1b2

    :cond_1b0
    move/from16 v13, v16

    :goto_1b2
    const/high16 v14, 0x41500000    # 13.0f

    .line 123
    invoke-static {v2, v4, v14, v13, v9}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v4

    const/16 v9, 0x11

    .line 125
    invoke-virtual {v4, v9}, Landroid/widget/TextView;->setGravity(I)V

    .line 126
    iget-boolean v9, v0, Lcom/etherealnymph/courseflow/NotesScreen;->privateTab:Z

    if-eqz v9, :cond_1cb

    const/high16 v9, 0x41300000    # 11.0f

    const/high16 v13, 0x3f800000    # 1.0f

    invoke-static {v2, v7, v8, v13, v9}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v7

    const/4 v9, 0x0

    goto :goto_1dd

    :cond_1cb
    const/high16 v9, 0x41300000    # 11.0f

    .line 127
    invoke-static {v2, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    int-to-float v7, v7

    const/16 v8, 0xf

    invoke-static {v5, v8}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v8

    const/4 v9, 0x0

    invoke-static {v2, v9, v7, v8}, Lcom/etherealnymph/courseflow/Ui;->pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;

    move-result-object v7

    .line 126
    :goto_1dd
    invoke-virtual {v4, v7}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 128
    new-instance v7, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda2;

    const/4 v8, 0x2

    invoke-direct {v7, v0, v8}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;I)V

    invoke-virtual {v4, v7}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 135
    new-instance v7, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v8, 0x42100000    # 36.0f

    invoke-static {v2, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    const/high16 v13, 0x3f800000    # 1.0f

    invoke-direct {v7, v9, v8, v13}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v3, v4, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 137
    new-instance v4, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v7, -0x2

    const/4 v8, -0x1

    invoke-direct {v4, v8, v7}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v7, 0x41a00000    # 20.0f

    .line 139
    invoke-static {v2, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    const/high16 v13, 0x41600000    # 14.0f

    invoke-static {v2, v13}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-static {v2, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v13

    invoke-virtual {v4, v8, v14, v13, v9}, Landroid/view/ViewGroup$MarginLayoutParams;->setMargins(IIII)V

    .line 140
    invoke-virtual {v3, v4}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 61
    invoke-virtual {v1, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 145
    iget-boolean v1, v0, Lcom/etherealnymph/courseflow/NotesScreen;->privateTab:Z

    if-eqz v1, :cond_22a

    iget-boolean v3, v0, Lcom/etherealnymph/courseflow/NotesScreen;->unlocked:Z

    if-eqz v3, :cond_228

    iget-object v3, v11, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v3, v3, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    if-eqz v3, :cond_228

    goto :goto_22a

    :cond_228
    const/4 v3, 0x0

    goto :goto_22b

    :cond_22a
    :goto_22a
    const/4 v3, 0x1

    :goto_22b
    const/4 v4, 0x0

    if-eqz v3, :cond_292

    .line 62
    iget-object v3, v0, Lcom/etherealnymph/courseflow/NotesScreen;->root:Landroid/widget/LinearLayout;

    if-eqz v1, :cond_235

    const-string v1, "\u641c\u7d22\u79c1\u5bc6\u7b14\u8bb0"

    goto :goto_237

    :cond_235
    const-string v1, "\u641c\u7d22\u6807\u9898\u6216\u6b63\u6587"

    .line 149
    :goto_237
    invoke-static {v2, v1, v10}, Lcom/etherealnymph/courseflow/Ui;->searchBar(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/LinearLayout;

    move-result-object v1

    .line 348
    invoke-virtual {v1}, Landroid/view/View;->getTag()Ljava/lang/Object;

    move-result-object v7

    instance-of v7, v7, Landroid/widget/EditText;

    if-nez v7, :cond_245

    move-object v7, v4

    goto :goto_24b

    .line 349
    :cond_245
    invoke-virtual {v1}, Landroid/view/View;->getTag()Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Landroid/widget/EditText;

    .line 150
    :goto_24b
    iput-object v7, v0, Lcom/etherealnymph/courseflow/NotesScreen;->search:Landroid/widget/EditText;

    if-eqz v7, :cond_26c

    .line 152
    iget-object v8, v0, Lcom/etherealnymph/courseflow/NotesScreen;->query:Ljava/lang/String;

    invoke-virtual {v7, v8}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 153
    iget-object v7, v0, Lcom/etherealnymph/courseflow/NotesScreen;->search:Landroid/widget/EditText;

    invoke-virtual {v7}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v8

    invoke-interface {v8}, Ljava/lang/CharSequence;->length()I

    move-result v8

    invoke-virtual {v7, v8}, Landroid/widget/EditText;->setSelection(I)V

    .line 154
    iget-object v7, v0, Lcom/etherealnymph/courseflow/NotesScreen;->search:Landroid/widget/EditText;

    new-instance v8, Lcom/etherealnymph/courseflow/NotesScreen$1;

    const/4 v9, 0x0

    invoke-direct {v8, v9, v0}, Lcom/etherealnymph/courseflow/NotesScreen$1;-><init>(ILjava/lang/Object;)V

    invoke-virtual {v7, v8}, Landroid/widget/TextView;->addTextChangedListener(Landroid/text/TextWatcher;)V

    .line 170
    :cond_26c
    new-instance v7, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v8, -0x2

    const/4 v9, -0x1

    invoke-direct {v7, v9, v8}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v8, 0x41a00000    # 20.0f

    .line 172
    invoke-static {v2, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    const/high16 v13, 0x41200000    # 10.0f

    invoke-static {v2, v13}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v13

    invoke-static {v2, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    const/high16 v14, 0x40c00000    # 6.0f

    invoke-static {v2, v14}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-virtual {v7, v9, v13, v8, v14}, Landroid/view/ViewGroup$MarginLayoutParams;->setMargins(IIII)V

    .line 173
    invoke-virtual {v1, v7}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 62
    invoke-virtual {v3, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 63
    :cond_292
    new-instance v1, Landroid/widget/FrameLayout;

    invoke-direct {v1, v2}, Landroid/widget/FrameLayout;-><init>(Landroid/content/Context;)V

    iput-object v1, v0, Lcom/etherealnymph/courseflow/NotesScreen;->contentHost:Landroid/widget/FrameLayout;

    .line 64
    iget-object v3, v0, Lcom/etherealnymph/courseflow/NotesScreen;->root:Landroid/widget/LinearLayout;

    new-instance v7, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v8, 0x0

    const/4 v9, -0x1

    const/high16 v13, 0x3f800000    # 1.0f

    invoke-direct {v7, v9, v8, v13}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v3, v1, v7}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 178
    iget-object v1, v0, Lcom/etherealnymph/courseflow/NotesScreen;->contentHost:Landroid/widget/FrameLayout;

    if-nez v1, :cond_2ad

    goto/16 :goto_501

    .line 179
    :cond_2ad
    invoke-virtual {v1}, Landroid/view/ViewGroup;->removeAllViews()V

    .line 180
    iput-object v4, v0, Lcom/etherealnymph/courseflow/NotesScreen;->listHost:Landroid/widget/LinearLayout;

    .line 181
    iget-boolean v1, v0, Lcom/etherealnymph/courseflow/NotesScreen;->privateTab:Z

    if-eqz v1, :cond_4ef

    .line 182
    iget-object v1, v11, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    iget v8, v10, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    const/high16 v14, 0x42900000    # 72.0f

    const/high16 v15, 0x42080000    # 34.0f

    const/high16 v3, 0x41f00000    # 30.0f

    const/high16 v4, 0x41d00000    # 26.0f

    if-nez v1, :cond_3cb

    .line 183
    iget-object v1, v0, Lcom/etherealnymph/courseflow/NotesScreen;->contentHost:Landroid/widget/FrameLayout;

    .line 410
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->screenScroll(Lcom/etherealnymph/courseflow/MainActivity;)Landroid/widget/ScrollView;

    move-result-object v11

    .line 411
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v7

    const/4 v13, 0x1

    .line 412
    invoke-virtual {v7, v13}, Landroid/widget/LinearLayout;->setGravity(I)V

    .line 413
    invoke-static {v2, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v13

    const/high16 v9, 0x41c00000    # 24.0f

    invoke-static {v2, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-static {v2, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-virtual {v7, v13, v9, v4, v3}, Landroid/view/View;->setPadding(IIII)V

    .line 414
    invoke-virtual {v11, v7}, Landroid/widget/ScrollView;->addView(Landroid/view/View;)V

    .line 416
    new-instance v3, Landroid/widget/FrameLayout;

    invoke-direct {v3, v2}, Landroid/widget/FrameLayout;-><init>(Landroid/content/Context;)V

    .line 417
    invoke-static {v2, v8, v15}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v4

    invoke-virtual {v3, v4}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const v4, 0x7f03001e

    const/16 v8, 0x20

    .line 418
    invoke-static {v2, v4, v8, v12}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v4

    .line 419
    new-instance v8, Landroid/widget/FrameLayout$LayoutParams;

    const/high16 v9, 0x42000000    # 32.0f

    invoke-static {v2, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-static {v2, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-direct {v8, v12, v9}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    const/16 v9, 0x11

    .line 420
    iput v9, v8, Landroid/widget/FrameLayout$LayoutParams;->gravity:I

    .line 421
    invoke-virtual {v3, v4, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 422
    new-instance v4, Landroid/widget/LinearLayout$LayoutParams;

    invoke-static {v2, v14}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-static {v2, v14}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-direct {v4, v8, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v7, v3, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const-string v3, "\u4e3a\u79c1\u5bc6\u7b14\u8bb0\u8bbe\u7f6e\u5bc6\u7801"

    const/4 v4, 0x1

    const/high16 v8, 0x41980000    # 19.0f

    .line 423
    invoke-static {v2, v3, v8, v5, v4}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v3

    .line 424
    invoke-virtual {v3, v9}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v4, 0x41800000    # 16.0f

    .line 425
    invoke-static {v2, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    const/4 v5, 0x0

    invoke-virtual {v3, v5, v4, v5, v5}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 426
    invoke-virtual {v7, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string v3, "\u6807\u9898\u4e0e\u6b63\u6587\u4f1a\u4f7f\u7528 AES-256-GCM \u52a0\u5bc6\u4fdd\u5b58\u3002\u5bc6\u7801\u4e0d\u4f1a\u88ab\u4e0a\u4f20\u6216\u5199\u5165\u5bfc\u51fa\u6587\u4ef6\uff0c\u4e5f\u65e0\u6cd5\u627e\u56de\u3002"

    const/high16 v4, 0x41480000    # 12.5f

    .line 427
    invoke-static {v2, v3, v4, v6, v5}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v3

    .line 429
    invoke-virtual {v3, v9}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v4, 0x41000000    # 8.0f

    .line 430
    invoke-static {v2, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    const/high16 v6, 0x41600000    # 14.0f

    invoke-static {v2, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-virtual {v3, v5, v4, v5, v6}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 431
    invoke-virtual {v7, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string v3, "\u8bbe\u7f6e\u5bc6\u7801\uff08\u81f3\u5c11 4 \u4f4d\uff09"

    .line 433
    invoke-static {v2, v3, v10}, Lcom/etherealnymph/courseflow/Ui;->passwordInput(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;

    move-result-object v3

    .line 803
    new-instance v4, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v5, -0x2

    const/4 v6, -0x1

    invoke-direct {v4, v6, v5}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    .line 434
    invoke-virtual {v7, v3, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const/16 v4, 0x8

    .line 435
    invoke-static {v2, v4}, Lcom/etherealnymph/courseflow/Ui;->spacer(Lcom/etherealnymph/courseflow/MainActivity;I)Landroid/view/View;

    move-result-object v4

    invoke-virtual {v7, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string v4, "\u518d\u6b21\u8f93\u5165\u5bc6\u7801"

    .line 436
    invoke-static {v2, v4, v10}, Lcom/etherealnymph/courseflow/Ui;->passwordInput(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;

    move-result-object v4

    .line 803
    new-instance v8, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v8, v6, v5}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    .line 437
    invoke-virtual {v7, v4, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const-string v8, "\u521b\u5efa\u79c1\u5bc6\u7a7a\u95f4"

    .line 439
    invoke-static {v2, v8, v10}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v8

    .line 440
    new-instance v9, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;

    const/4 v10, 0x6

    invoke-direct {v9, v0, v3, v4, v10}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v8, v9}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 803
    new-instance v0, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v0, v6, v5}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/16 v3, 0xc

    int-to-float v3, v3

    .line 809
    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    iput v3, v0, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 467
    invoke-virtual {v7, v8, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const-string v0, "\u5fd8\u8bb0\u5bc6\u7801\u5c06\u65e0\u6cd5\u6062\u590d\u5df2\u52a0\u5bc6\u5185\u5bb9\uff0c\u53ea\u80fd\u91cd\u7f6e\u79c1\u5bc6\u7a7a\u95f4\u3002"

    move/from16 v9, v16

    const/high16 v3, 0x41380000    # 11.5f

    const/4 v4, 0x0

    .line 111
    invoke-static {v2, v0, v3, v9, v4}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v0

    const/16 v3, 0x11

    .line 470
    invoke-virtual {v0, v3}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v3, 0x41400000    # 12.0f

    .line 471
    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    invoke-virtual {v0, v4, v2, v4, v4}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 472
    invoke-virtual {v7, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 197
    new-instance v0, Landroid/widget/FrameLayout$LayoutParams;

    const/4 v2, -0x1

    invoke-direct {v0, v2, v2}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    .line 183
    invoke-virtual {v1, v11, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    goto/16 :goto_501

    :cond_3cb
    move/from16 v9, v16

    .line 184
    iget-boolean v1, v0, Lcom/etherealnymph/courseflow/NotesScreen;->unlocked:Z

    if-nez v1, :cond_4dc

    .line 185
    iget-object v1, v0, Lcom/etherealnymph/courseflow/NotesScreen;->contentHost:Landroid/widget/FrameLayout;

    .line 477
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->screenScroll(Lcom/etherealnymph/courseflow/MainActivity;)Landroid/widget/ScrollView;

    move-result-object v7

    .line 478
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v13

    const/4 v14, 0x1

    .line 479
    invoke-virtual {v13, v14}, Landroid/widget/LinearLayout;->setGravity(I)V

    .line 480
    invoke-static {v2, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    const/high16 v15, 0x41e00000    # 28.0f

    invoke-static {v2, v15}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    invoke-static {v2, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    move-object/from16 v16, v1

    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    invoke-virtual {v13, v14, v15, v4, v1}, Landroid/view/View;->setPadding(IIII)V

    .line 481
    invoke-virtual {v7, v13}, Landroid/widget/ScrollView;->addView(Landroid/view/View;)V

    .line 483
    new-instance v1, Landroid/widget/FrameLayout;

    invoke-direct {v1, v2}, Landroid/widget/FrameLayout;-><init>(Landroid/content/Context;)V

    const/high16 v4, 0x42080000    # 34.0f

    .line 484
    invoke-static {v2, v8, v4}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v4

    invoke-virtual {v1, v4}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const v4, 0x7f030012

    const/16 v8, 0x1e

    .line 485
    invoke-static {v2, v4, v8, v12}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v4

    .line 486
    new-instance v8, Landroid/widget/FrameLayout$LayoutParams;

    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-direct {v8, v12, v3}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    const/16 v3, 0x11

    .line 487
    iput v3, v8, Landroid/widget/FrameLayout$LayoutParams;->gravity:I

    .line 488
    invoke-virtual {v1, v4, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 489
    new-instance v4, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v8, 0x42900000    # 72.0f

    invoke-static {v2, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-static {v2, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-direct {v4, v12, v8}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v13, v1, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const-string v1, "\u79c1\u5bc6\u7b14\u8bb0\u5df2\u9501\u5b9a"

    const/4 v4, 0x1

    const/high16 v8, 0x41980000    # 19.0f

    .line 490
    invoke-static {v2, v1, v8, v5, v4}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v1

    .line 491
    invoke-virtual {v1, v3}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v3, 0x41800000    # 16.0f

    .line 492
    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    const/4 v3, 0x0

    invoke-virtual {v1, v3, v4, v3, v3}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 493
    invoke-virtual {v13, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 494
    iget-object v1, v11, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    if-nez v1, :cond_457

    const/4 v14, 0x0

    goto :goto_45d

    :cond_457
    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->size()I

    move-result v14

    .line 495
    :goto_45d
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v1, v14}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v3, " \u6761\u52a0\u5bc6\u7b14\u8bb0\u3002\u8f93\u5165\u5bc6\u7801\u540e\u624d\u80fd\u67e5\u770b\u548c\u7f16\u8f91\u3002"

    invoke-virtual {v1, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    const/high16 v3, 0x41480000    # 12.5f

    const/4 v4, 0x0

    invoke-static {v2, v1, v3, v6, v4}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v1

    const/16 v3, 0x11

    .line 496
    invoke-virtual {v1, v3}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v3, 0x41000000    # 8.0f

    .line 497
    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    const/high16 v5, 0x41800000    # 16.0f

    invoke-static {v2, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-virtual {v1, v4, v3, v4, v5}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 498
    invoke-virtual {v13, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string v1, "\u8f93\u5165\u79c1\u5bc6\u5bc6\u7801"

    .line 500
    invoke-static {v2, v1, v10}, Lcom/etherealnymph/courseflow/Ui;->passwordInput(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;

    move-result-object v1

    .line 803
    new-instance v3, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v4, -0x2

    const/4 v5, -0x1

    invoke-direct {v3, v5, v4}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    .line 501
    invoke-virtual {v13, v1, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const-string v3, "\u89e3\u9501"

    .line 502
    invoke-static {v2, v3, v10}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v3

    .line 503
    new-instance v4, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;

    const/4 v5, 0x7

    invoke-direct {v4, v0, v1, v5}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v3, v4}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 803
    new-instance v1, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v4, -0x2

    const/4 v5, -0x1

    invoke-direct {v1, v5, v4}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/16 v4, 0xc

    int-to-float v4, v4

    .line 809
    invoke-static {v2, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    iput v4, v1, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 515
    invoke-virtual {v13, v3, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const-string v1, "\u5fd8\u8bb0\u5bc6\u7801\uff1f\u91cd\u7f6e\u79c1\u5bc6\u7a7a\u95f4"

    .line 516
    invoke-static {v2, v1, v9}, Lcom/etherealnymph/courseflow/Ui;->textButton(Landroid/content/Context;Ljava/lang/String;I)Landroid/widget/TextView;

    move-result-object v1

    .line 517
    new-instance v2, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda2;

    const/4 v3, 0x6

    invoke-direct {v2, v0, v3}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;I)V

    invoke-virtual {v1, v2}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 518
    invoke-virtual {v13, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 197
    new-instance v0, Landroid/widget/FrameLayout$LayoutParams;

    const/4 v1, -0x1

    invoke-direct {v0, v1, v1}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    move-object/from16 v1, v16

    .line 185
    invoke-virtual {v1, v7, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    goto :goto_501

    :cond_4dc
    const/4 v1, -0x1

    .line 187
    iget-object v2, v0, Lcom/etherealnymph/courseflow/NotesScreen;->contentHost:Landroid/widget/FrameLayout;

    invoke-direct/range {p0 .. p0}, Lcom/etherealnymph/courseflow/NotesScreen;->listScroll()Landroid/widget/ScrollView;

    move-result-object v3

    .line 197
    new-instance v4, Landroid/widget/FrameLayout$LayoutParams;

    invoke-direct {v4, v1, v1}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    .line 187
    invoke-virtual {v2, v3, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 188
    invoke-direct/range {p0 .. p0}, Lcom/etherealnymph/courseflow/NotesScreen;->renderListOnly()V

    goto :goto_501

    :cond_4ef
    const/4 v1, -0x1

    .line 191
    iget-object v2, v0, Lcom/etherealnymph/courseflow/NotesScreen;->contentHost:Landroid/widget/FrameLayout;

    invoke-direct/range {p0 .. p0}, Lcom/etherealnymph/courseflow/NotesScreen;->listScroll()Landroid/widget/ScrollView;

    move-result-object v3

    .line 197
    new-instance v4, Landroid/widget/FrameLayout$LayoutParams;

    invoke-direct {v4, v1, v1}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    .line 191
    invoke-virtual {v2, v3, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 192
    invoke-direct/range {p0 .. p0}, Lcom/etherealnymph/courseflow/NotesScreen;->renderListOnly()V

    :goto_501
    return-void
.end method

.method private renderListOnly()V
    .registers 18

    move-object/from16 v0, p0

    .line 211
    iget-object v1, v0, Lcom/etherealnymph/courseflow/NotesScreen;->listHost:Landroid/widget/LinearLayout;

    if-nez v1, :cond_7

    return-void

    .line 212
    :cond_7
    invoke-virtual {v1}, Landroid/view/ViewGroup;->removeAllViews()V

    .line 213
    iget-boolean v1, v0, Lcom/etherealnymph/courseflow/NotesScreen;->privateTab:Z

    const/high16 v2, 0x40800000    # 4.0f

    const/high16 v3, 0x433e0000    # 190.0f

    iget-object v6, v0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    const/4 v7, -0x2

    const/4 v8, 0x1

    const/4 v9, 0x0

    const-string v10, " \u4e2a\u9644\u4ef6"

    const-string v11, "  \u00b7  "

    const-string v12, "\u6362\u4e00\u4e2a\u5173\u952e\u8bcd\u8bd5\u8bd5\u3002"

    const-string v13, "\u65e0\u6807\u9898"

    iget-object v14, v0, Lcom/etherealnymph/courseflow/NotesScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    if-eqz v1, :cond_1fd

    .line 536
    iget-object v1, v0, Lcom/etherealnymph/courseflow/NotesScreen;->vault:Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;

    if-nez v1, :cond_27

    goto/16 :goto_3fe

    .line 537
    :cond_27
    new-instance v1, Ljava/util/ArrayList;

    iget-object v15, v0, Lcom/etherealnymph/courseflow/NotesScreen;->vault:Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;

    iget-object v15, v15, Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;->notes:Ljava/util/ArrayList;

    invoke-direct {v1, v15}, Ljava/util/ArrayList;-><init>(Ljava/util/Collection;)V

    .line 538
    iget-object v15, v0, Lcom/etherealnymph/courseflow/NotesScreen;->query:Ljava/lang/String;

    invoke-virtual {v15}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v15

    sget-object v4, Ljava/util/Locale;->ROOT:Ljava/util/Locale;

    invoke-virtual {v15, v4}, Ljava/lang/String;->toLowerCase(Ljava/util/Locale;)Ljava/lang/String;

    move-result-object v4

    .line 539
    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v15

    if-nez v15, :cond_4a

    .line 540
    new-instance v15, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda0;

    invoke-direct {v15, v0, v4, v9}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;Ljava/lang/String;I)V

    invoke-virtual {v1, v15}, Ljava/util/ArrayList;->removeIf(Ljava/util/function/Predicate;)Z

    .line 542
    :cond_4a
    new-instance v15, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda1;

    invoke-direct {v15, v9}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda1;-><init>(I)V

    invoke-virtual {v1, v15}, Ljava/util/ArrayList;->sort(Ljava/util/Comparator;)V

    .line 543
    invoke-virtual {v1}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v15

    const v5, 0x7f030012

    if-eqz v15, :cond_a6

    .line 544
    iget-object v1, v0, Lcom/etherealnymph/courseflow/NotesScreen;->listHost:Landroid/widget/LinearLayout;

    .line 545
    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v10

    if-eqz v10, :cond_66

    const-string v10, "\u79c1\u5bc6\u7a7a\u95f4\u662f\u7a7a\u7684"

    goto :goto_68

    :cond_66
    const-string v10, "\u6ca1\u6709\u627e\u5230\u76f8\u5173\u79c1\u5bc6\u7b14\u8bb0"

    .line 546
    :goto_68
    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v11

    if-eqz v11, :cond_70

    const-string v12, "\u53ea\u6709\u8f93\u5165\u5bc6\u7801\u540e\uff0c\u8fd9\u91cc\u7684\u5185\u5bb9\u624d\u4f1a\u88ab\u89e3\u5bc6\u3002"

    .line 544
    :cond_70
    invoke-static {v6, v5, v10, v12, v14}, Lcom/etherealnymph/courseflow/Ui;->emptyState(Lcom/etherealnymph/courseflow/MainActivity;ILjava/lang/String;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/LinearLayout;

    move-result-object v5

    invoke-virtual {v1, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 547
    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-eqz v1, :cond_3fe

    const-string v1, "\u5199\u4e00\u6761\u79c1\u5bc6\u7b14\u8bb0"

    .line 548
    invoke-static {v6, v1, v14}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v1

    .line 549
    new-instance v4, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda2;

    invoke-direct {v4, v0, v9}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;I)V

    invoke-virtual {v1, v4}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 814
    new-instance v4, Landroid/widget/LinearLayout$LayoutParams;

    .line 815
    invoke-static {v6, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-direct {v4, v3, v7}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    .line 816
    iput v8, v4, Landroid/widget/LinearLayout$LayoutParams;->gravity:I

    .line 817
    invoke-static {v6, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    iput v2, v4, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 550
    invoke-virtual {v1, v4}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 551
    iget-object v0, v0, Lcom/etherealnymph/courseflow/NotesScreen;->listHost:Landroid/widget/LinearLayout;

    invoke-virtual {v0, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    goto/16 :goto_3fe

    .line 555
    :cond_a6
    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    move v2, v5

    const/high16 v4, 0x41900000    # 18.0f

    const/high16 v5, 0x3f800000    # 1.0f

    :goto_af
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v3

    if-eqz v3, :cond_3fe

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v3

    check-cast v3, Lcom/etherealnymph/courseflow/PrivateVault$Secret;

    iget-object v7, v0, Lcom/etherealnymph/courseflow/NotesScreen;->listHost:Landroid/widget/LinearLayout;

    .line 559
    invoke-static {v6}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v8

    .line 560
    iget v9, v14, Lcom/etherealnymph/courseflow/Palette;->surface:I

    iget v12, v14, Lcom/etherealnymph/courseflow/Palette;->line:I

    invoke-static {v6, v9, v12, v5, v4}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v4

    invoke-virtual {v8, v4}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v4, 0x41500000    # 13.0f

    .line 561
    invoke-static {v6, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {v6, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    const/high16 v12, 0x41400000    # 12.0f

    invoke-static {v6, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-static {v6, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-virtual {v8, v5, v9, v12, v4}, Landroid/view/View;->setPadding(IIII)V

    .line 562
    new-instance v4, Landroid/widget/FrameLayout;

    invoke-direct {v4, v6}, Landroid/widget/FrameLayout;-><init>(Landroid/content/Context;)V

    .line 563
    iget v5, v14, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    const/high16 v9, 0x41300000    # 11.0f

    invoke-static {v6, v5, v9}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v5

    invoke-virtual {v4, v5}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/16 v5, 0xf

    .line 564
    iget v12, v14, Lcom/etherealnymph/courseflow/Palette;->primary:I

    invoke-static {v6, v2, v5, v12}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v2

    .line 565
    new-instance v5, Landroid/widget/FrameLayout$LayoutParams;

    const/high16 v12, 0x41700000    # 15.0f

    invoke-static {v6, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    invoke-static {v6, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-direct {v5, v15, v12}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    const/16 v12, 0x11

    .line 566
    iput v12, v5, Landroid/widget/FrameLayout$LayoutParams;->gravity:I

    .line 567
    invoke-virtual {v4, v2, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 568
    new-instance v2, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v5, 0x42080000    # 34.0f

    invoke-static {v6, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-static {v6, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-direct {v2, v12, v5}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    .line 569
    invoke-static {v6, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    iput v5, v2, Landroid/widget/LinearLayout$LayoutParams;->rightMargin:I

    .line 570
    invoke-virtual {v8, v4, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 571
    invoke-static {v6}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    .line 572
    iget-object v4, v3, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->title:Ljava/lang/String;

    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v4

    if-eqz v4, :cond_137

    move-object v4, v13

    goto :goto_139

    :cond_137
    iget-object v4, v3, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->title:Ljava/lang/String;

    :goto_139
    const/high16 v5, 0x41600000    # 14.0f

    iget v9, v14, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/4 v12, 0x1

    invoke-static {v6, v4, v5, v9, v12}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v4

    invoke-virtual {v2, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 573
    iget-object v4, v3, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->body:Ljava/lang/String;

    invoke-static {v4}, Lcom/etherealnymph/courseflow/WeekSpec;->stripForPreview(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    const/16 v5, 0xa

    const/16 v9, 0x20

    invoke-virtual {v4, v5, v9}, Ljava/lang/String;->replace(CC)Ljava/lang/String;

    move-result-object v4

    .line 574
    iget-object v5, v3, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->attachments:Ljava/util/ArrayList;

    if-eqz v5, :cond_17f

    invoke-virtual {v5}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v5

    if-nez v5, :cond_17f

    .line 575
    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v5

    if-nez v5, :cond_167

    invoke-virtual {v4, v11}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    .line 576
    :cond_167
    iget-object v5, v3, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->attachments:Ljava/util/ArrayList;

    invoke-virtual {v5}, Ljava/util/ArrayList;->size()I

    move-result v5

    new-instance v9, Ljava/lang/StringBuilder;

    invoke-direct {v9}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v9, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v9, v5}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v9, v10}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v9}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    .line 578
    :cond_17f
    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v5

    if-nez v5, :cond_1a3

    const/high16 v5, 0x41380000    # 11.5f

    .line 579
    iget v9, v14, Lcom/etherealnymph/courseflow/Palette;->sub:I

    const/4 v12, 0x0

    invoke-static {v6, v4, v5, v9, v12}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v4

    const/4 v5, 0x2

    .line 580
    invoke-virtual {v4, v5}, Landroid/widget/TextView;->setMaxLines(I)V

    .line 581
    sget-object v5, Landroid/text/TextUtils$TruncateAt;->END:Landroid/text/TextUtils$TruncateAt;

    invoke-virtual {v4, v5}, Landroid/widget/TextView;->setEllipsize(Landroid/text/TextUtils$TruncateAt;)V

    const/high16 v5, 0x40a00000    # 5.0f

    .line 582
    invoke-static {v6, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-virtual {v4, v12, v5, v12, v12}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 583
    invoke-virtual {v2, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 585
    :cond_1a3
    iget-wide v4, v3, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->updatedAt:J

    invoke-static {v4, v5}, Lcom/etherealnymph/courseflow/Dates;->dateOf(J)Ljava/time/LocalDate;

    move-result-object v4

    invoke-static {v4}, Lcom/etherealnymph/courseflow/Dates;->relative(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v4

    move-object v5, v13

    iget-wide v12, v3, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->updatedAt:J

    .line 586
    invoke-static {v12, v13}, Lcom/etherealnymph/courseflow/Dates;->timeOf(J)Ljava/time/LocalTime;

    move-result-object v9

    invoke-static {v9}, Lcom/etherealnymph/courseflow/Dates;->time(Ljava/time/LocalTime;)Ljava/lang/String;

    move-result-object v9

    .line 0
    invoke-static {v4, v11, v9}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    .line 586
    iget v9, v14, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const/high16 v12, 0x41200000    # 10.0f

    const/4 v13, 0x0

    .line 585
    invoke-static {v6, v4, v12, v9, v13}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v4

    invoke-virtual {v2, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 587
    new-instance v4, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v9, 0x3f800000    # 1.0f

    const/4 v12, -0x2

    invoke-direct {v4, v13, v12, v9}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v8, v2, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const/4 v2, 0x1

    .line 589
    invoke-virtual {v8, v2}, Landroid/view/View;->setClickable(Z)V

    .line 590
    new-instance v2, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;

    const/16 v4, 0x8

    invoke-direct {v2, v0, v3, v4}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v8, v2}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 796
    new-instance v2, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v3, -0x1

    invoke-direct {v2, v3, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v3, 0x41100000    # 9.0f

    .line 798
    invoke-static {v6, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    iput v3, v2, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 555
    invoke-virtual {v7, v8, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const/high16 v4, 0x41900000    # 18.0f

    const v2, 0x7f030012

    const/high16 v3, 0x3f800000    # 1.0f

    move-object v13, v5

    move v5, v3

    goto/16 :goto_af

    :cond_1fd
    move-object v5, v13

    .line 219
    new-instance v1, Ljava/util/ArrayList;

    iget-object v4, v0, Lcom/etherealnymph/courseflow/NotesScreen;->store:Lcom/etherealnymph/courseflow/Store;

    iget-object v4, v4, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v4, v4, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    invoke-direct {v1, v4}, Ljava/util/ArrayList;-><init>(Ljava/util/Collection;)V

    .line 220
    iget-object v4, v0, Lcom/etherealnymph/courseflow/NotesScreen;->query:Ljava/lang/String;

    invoke-virtual {v4}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v4

    sget-object v7, Ljava/util/Locale;->ROOT:Ljava/util/Locale;

    invoke-virtual {v4, v7}, Ljava/lang/String;->toLowerCase(Ljava/util/Locale;)Ljava/lang/String;

    move-result-object v4

    .line 221
    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v7

    if-nez v7, :cond_224

    .line 222
    new-instance v7, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda0;

    const/4 v8, 0x1

    invoke-direct {v7, v0, v4, v8}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;Ljava/lang/String;I)V

    invoke-virtual {v1, v7}, Ljava/util/ArrayList;->removeIf(Ljava/util/function/Predicate;)Z

    .line 224
    :cond_224
    new-instance v7, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda1;

    const/4 v8, 0x2

    invoke-direct {v7, v8}, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda1;-><init>(I)V

    invoke-static {v7}, Ljava/util/Comparator;->comparing(Ljava/util/function/Function;)Ljava/util/Comparator;

    move-result-object v7

    new-instance v8, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda1;

    const/4 v9, 0x3

    invoke-direct {v8, v9}, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda1;-><init>(I)V

    .line 225
    invoke-interface {v7, v8}, Ljava/util/Comparator;->thenComparing(Ljava/util/function/Function;)Ljava/util/Comparator;

    move-result-object v7

    .line 224
    invoke-virtual {v1, v7}, Ljava/util/ArrayList;->sort(Ljava/util/Comparator;)V

    .line 226
    invoke-virtual {v1}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v7

    if-eqz v7, :cond_292

    .line 227
    iget-object v1, v0, Lcom/etherealnymph/courseflow/NotesScreen;->listHost:Landroid/widget/LinearLayout;

    .line 228
    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v5

    if-eqz v5, :cond_24c

    const-string v5, "\u8fd8\u6ca1\u6709\u7b14\u8bb0"

    goto :goto_24e

    :cond_24c
    const-string v5, "\u6ca1\u6709\u627e\u5230\u76f8\u5173\u7b14\u8bb0"

    .line 229
    :goto_24e
    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v7

    if-eqz v7, :cond_256

    const-string v12, "\u8bb0\u5f55\u8bfe\u5802\u3001\u60f3\u6cd5\u4e0e\u5ffd\u7136\u51fa\u73b0\u7684\u53e5\u5b50\u3002"

    :cond_256
    const v7, 0x7f030016

    .line 227
    invoke-static {v6, v7, v5, v12, v14}, Lcom/etherealnymph/courseflow/Ui;->emptyState(Lcom/etherealnymph/courseflow/MainActivity;ILjava/lang/String;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/LinearLayout;

    move-result-object v5

    invoke-virtual {v1, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 230
    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-eqz v1, :cond_3fe

    const-string v1, "\u5199\u7b2c\u4e00\u6761\u7b14\u8bb0"

    .line 231
    invoke-static {v6, v1, v14}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v1

    .line 232
    new-instance v4, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda2;

    const/4 v5, 0x7

    invoke-direct {v4, v0, v5}, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/NotesScreen;I)V

    invoke-virtual {v1, v4}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 814
    new-instance v4, Landroid/widget/LinearLayout$LayoutParams;

    .line 815
    invoke-static {v6, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    const/4 v5, -0x2

    invoke-direct {v4, v3, v5}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/4 v3, 0x1

    .line 816
    iput v3, v4, Landroid/widget/LinearLayout$LayoutParams;->gravity:I

    .line 817
    invoke-static {v6, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    iput v2, v4, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 233
    invoke-virtual {v1, v4}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 234
    iget-object v0, v0, Lcom/etherealnymph/courseflow/NotesScreen;->listHost:Landroid/widget/LinearLayout;

    invoke-virtual {v0, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    goto/16 :goto_3fe

    .line 238
    :cond_292
    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :goto_296
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_3fe

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Note;

    iget-object v3, v0, Lcom/etherealnymph/courseflow/NotesScreen;->listHost:Landroid/widget/LinearLayout;

    .line 242
    invoke-static {v6}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v4

    .line 243
    iget v7, v14, Lcom/etherealnymph/courseflow/Palette;->surface:I

    iget v8, v14, Lcom/etherealnymph/courseflow/Palette;->line:I

    const/high16 v9, 0x41900000    # 18.0f

    const/high16 v12, 0x3f800000    # 1.0f

    invoke-static {v6, v7, v8, v12, v9}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v7

    invoke-virtual {v4, v7}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/4 v7, 0x0

    .line 244
    invoke-static {v6, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    const/high16 v8, 0x41500000    # 13.0f

    invoke-static {v6, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    const/high16 v12, 0x41400000    # 12.0f

    invoke-static {v6, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-static {v6, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-virtual {v4, v7, v9, v12, v8}, Landroid/view/View;->setPadding(IIII)V

    .line 245
    new-instance v7, Landroid/view/View;

    invoke-direct {v7, v6}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    .line 246
    iget v8, v2, Lcom/etherealnymph/courseflow/Store$Note;->color:I

    const/high16 v9, 0x40000000    # 2.0f

    invoke-static {v6, v8, v9}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v8

    invoke-virtual {v7, v8}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 247
    new-instance v8, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v9, 0x40400000    # 3.0f

    invoke-static {v6, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    const/high16 v12, 0x42580000    # 54.0f

    invoke-static {v6, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-direct {v8, v9, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v9, 0x41500000    # 13.0f

    .line 248
    invoke-static {v6, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    const/4 v12, 0x0

    invoke-virtual {v8, v12, v12, v9, v12}, Landroid/view/ViewGroup$MarginLayoutParams;->setMargins(IIII)V

    .line 249
    invoke-virtual {v4, v7, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 251
    invoke-static {v6}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v7

    .line 252
    invoke-static {v6}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v8

    .line 253
    iget-object v9, v2, Lcom/etherealnymph/courseflow/Store$Note;->title:Ljava/lang/String;

    invoke-virtual {v9}, Ljava/lang/String;->isEmpty()Z

    move-result v9

    if-eqz v9, :cond_30f

    move-object v9, v5

    goto :goto_311

    :cond_30f
    iget-object v9, v2, Lcom/etherealnymph/courseflow/Store$Note;->title:Ljava/lang/String;

    :goto_311
    iget v12, v14, Lcom/etherealnymph/courseflow/Palette;->ink:I

    const/4 v13, 0x1

    const/high16 v15, 0x41700000    # 15.0f

    invoke-static {v6, v9, v15, v12, v13}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v9

    .line 255
    invoke-virtual {v9, v13}, Landroid/widget/TextView;->setMaxLines(I)V

    .line 256
    sget-object v12, Landroid/text/TextUtils$TruncateAt;->END:Landroid/text/TextUtils$TruncateAt;

    invoke-virtual {v9, v12}, Landroid/widget/TextView;->setEllipsize(Landroid/text/TextUtils$TruncateAt;)V

    .line 257
    new-instance v12, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v13, -0x2

    const/high16 v15, 0x3f800000    # 1.0f

    move-object/from16 v16, v1

    const/4 v1, 0x0

    invoke-direct {v12, v1, v13, v15}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v8, v9, v12}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 259
    iget-boolean v1, v2, Lcom/etherealnymph/courseflow/Store$Note;->pinned:Z

    if-eqz v1, :cond_342

    const/16 v1, 0xd

    iget v9, v14, Lcom/etherealnymph/courseflow/Palette;->primary:I

    const v12, 0x7f030019

    invoke-static {v6, v12, v1, v9}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v1

    invoke-virtual {v8, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 260
    :cond_342
    invoke-virtual {v7, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 261
    iget-object v1, v2, Lcom/etherealnymph/courseflow/Store$Note;->body:Ljava/lang/String;

    invoke-static {v1}, Lcom/etherealnymph/courseflow/WeekSpec;->stripForPreview(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    const/16 v8, 0xa

    const/16 v9, 0x20

    invoke-virtual {v1, v8, v9}, Ljava/lang/String;->replace(CC)Ljava/lang/String;

    move-result-object v1

    .line 262
    iget-object v8, v2, Lcom/etherealnymph/courseflow/Store$Note;->attachments:Ljava/util/ArrayList;

    if-eqz v8, :cond_37f

    invoke-virtual {v8}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v8

    if-nez v8, :cond_37f

    .line 263
    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v8

    if-nez v8, :cond_367

    invoke-virtual {v1, v11}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    .line 264
    :cond_367
    iget-object v8, v2, Lcom/etherealnymph/courseflow/Store$Note;->attachments:Ljava/util/ArrayList;

    invoke-virtual {v8}, Ljava/util/ArrayList;->size()I

    move-result v8

    new-instance v9, Ljava/lang/StringBuilder;

    invoke-direct {v9}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v9, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v9, v8}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v9, v10}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v9}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    .line 266
    :cond_37f
    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v8

    if-nez v8, :cond_3a3

    .line 267
    iget v8, v14, Lcom/etherealnymph/courseflow/Palette;->sub:I

    const/high16 v9, 0x41400000    # 12.0f

    const/4 v12, 0x0

    invoke-static {v6, v1, v9, v8, v12}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v1

    const/4 v8, 0x2

    .line 268
    invoke-virtual {v1, v8}, Landroid/widget/TextView;->setMaxLines(I)V

    .line 269
    sget-object v8, Landroid/text/TextUtils$TruncateAt;->END:Landroid/text/TextUtils$TruncateAt;

    invoke-virtual {v1, v8}, Landroid/widget/TextView;->setEllipsize(Landroid/text/TextUtils$TruncateAt;)V

    const/high16 v8, 0x40c00000    # 6.0f

    .line 270
    invoke-static {v6, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-virtual {v1, v12, v8, v12, v12}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 271
    invoke-virtual {v7, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 273
    :cond_3a3
    iget-wide v8, v2, Lcom/etherealnymph/courseflow/Store$Note;->updatedAt:J

    invoke-static {v8, v9}, Lcom/etherealnymph/courseflow/Dates;->dateOf(J)Ljava/time/LocalDate;

    move-result-object v1

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Dates;->relative(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v1

    iget-wide v8, v2, Lcom/etherealnymph/courseflow/Store$Note;->updatedAt:J

    .line 274
    invoke-static {v8, v9}, Lcom/etherealnymph/courseflow/Dates;->timeOf(J)Ljava/time/LocalTime;

    move-result-object v8

    invoke-static {v8}, Lcom/etherealnymph/courseflow/Dates;->time(Ljava/time/LocalTime;)Ljava/lang/String;

    move-result-object v8

    .line 0
    invoke-static {v1, v11, v8}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    .line 274
    iget v8, v14, Lcom/etherealnymph/courseflow/Palette;->faint:I

    const/high16 v9, 0x41200000    # 10.0f

    const/4 v12, 0x0

    .line 273
    invoke-static {v6, v1, v9, v8, v12}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v1

    const/high16 v8, 0x40e00000    # 7.0f

    .line 275
    invoke-static {v6, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-virtual {v1, v12, v8, v12, v12}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 276
    invoke-virtual {v7, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 277
    new-instance v1, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v8, 0x3f800000    # 1.0f

    const/4 v9, -0x2

    invoke-direct {v1, v12, v9, v8}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v4, v7, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const/4 v1, 0x1

    .line 279
    invoke-virtual {v4, v1}, Landroid/view/View;->setClickable(Z)V

    .line 280
    new-instance v1, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;

    const/16 v7, 0x9

    invoke-direct {v1, v0, v2, v7}, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v4, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 796
    new-instance v1, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v2, -0x1

    invoke-direct {v1, v2, v9}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v2, 0x41100000    # 9.0f

    .line 798
    invoke-static {v6, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    iput v2, v1, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 238
    invoke-virtual {v3, v4, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    move-object/from16 v1, v16

    goto/16 :goto_296

    :cond_3fe
    :goto_3fe
    return-void
.end method


# virtual methods
.method public final build()Landroid/view/View;
    .registers 2

    .line 51
    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->root:Landroid/widget/LinearLayout;

    .line 52
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/NotesScreen;->rebuildAll()V

    .line 53
    iget-object p0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->root:Landroid/widget/LinearLayout;

    return-object p0
.end method

.method public final lockNow()V
    .registers 3

    .line 774
    iget-boolean v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->unlocked:Z

    if-nez v0, :cond_9

    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->privateSheet:Lcom/etherealnymph/courseflow/Sheet;

    if-nez v0, :cond_9

    return-void

    .line 775
    :cond_9
    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->privateSheet:Lcom/etherealnymph/courseflow/Sheet;

    const/4 v1, 0x0

    if-eqz v0, :cond_13

    .line 776
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 777
    iput-object v1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->privateSheet:Lcom/etherealnymph/courseflow/Sheet;

    :cond_13
    const/4 v0, 0x0

    .line 779
    iput-boolean v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->unlocked:Z

    .line 780
    iput-object v1, p0, Lcom/etherealnymph/courseflow/NotesScreen;->vault:Lcom/etherealnymph/courseflow/PrivateVault$Unlocked;

    const/4 v0, 0x1

    .line 781
    iput-boolean v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->needsRebuild:Z

    return-void
.end method

.method public final onActivityResume()V
    .registers 2

    .line 785
    iget-boolean v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->needsRebuild:Z

    if-eqz v0, :cond_12

    iget-boolean v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->privateTab:Z

    if-eqz v0, :cond_12

    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->root:Landroid/widget/LinearLayout;

    if-eqz v0, :cond_12

    const/4 v0, 0x0

    .line 786
    iput-boolean v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->needsRebuild:Z

    .line 787
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/NotesScreen;->rebuildAll()V

    :cond_12
    return-void
.end method

.method public final onBack()Z
    .registers 5

    .line 823
    iget-boolean v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->privateTab:Z

    const/4 v1, 0x1

    const/4 v2, 0x0

    const-string v3, ""

    if-eqz v0, :cond_10

    .line 824
    iput-boolean v2, p0, Lcom/etherealnymph/courseflow/NotesScreen;->privateTab:Z

    .line 825
    iput-object v3, p0, Lcom/etherealnymph/courseflow/NotesScreen;->query:Ljava/lang/String;

    .line 826
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/NotesScreen;->rebuildAll()V

    return v1

    .line 829
    :cond_10
    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->query:Ljava/lang/String;

    if-eqz v0, :cond_27

    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_27

    .line 830
    iput-object v3, p0, Lcom/etherealnymph/courseflow/NotesScreen;->query:Ljava/lang/String;

    .line 831
    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen;->search:Landroid/widget/EditText;

    if-eqz v0, :cond_23

    invoke-virtual {v0, v3}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 832
    :cond_23
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/NotesScreen;->renderListOnly()V

    return v1

    :cond_27
    return v2
.end method
