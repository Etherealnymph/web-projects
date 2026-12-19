.class final Lcom/etherealnymph/dim/DimAccessibilityService$2;
.super Landroid/content/BroadcastReceiver;
.source "SourceFile"


# instance fields
.field final synthetic this$0:Lcom/etherealnymph/dim/DimAccessibilityService;


# direct methods
.method constructor <init>(Lcom/etherealnymph/dim/DimAccessibilityService;)V
    .registers 2

    .line 216
    iput-object p1, p0, Lcom/etherealnymph/dim/DimAccessibilityService$2;->this$0:Lcom/etherealnymph/dim/DimAccessibilityService;

    invoke-direct {p0}, Landroid/content/BroadcastReceiver;-><init>()V

    return-void
.end method


# virtual methods
.method public final onReceive(Landroid/content/Context;Landroid/content/Intent;)V
    .registers 6

    .line 219
    iget-object p0, p0, Lcom/etherealnymph/dim/DimAccessibilityService$2;->this$0:Lcom/etherealnymph/dim/DimAccessibilityService;

    invoke-static {p0}, Lcom/etherealnymph/dim/DimAccessibilityService;->-$$Nest$fgetball(Lcom/etherealnymph/dim/DimAccessibilityService;)Lcom/etherealnymph/dim/FloatingBallView;

    move-result-object p1

    if-eqz p1, :cond_74

    invoke-virtual {p2}, Landroid/content/Intent;->getAction()Ljava/lang/String;

    move-result-object p1

    if-nez p1, :cond_10

    goto/16 :goto_74

    .line 222
    :cond_10
    invoke-virtual {p2}, Landroid/content/Intent;->getAction()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    invoke-virtual {p1}, Ljava/lang/String;->hashCode()I

    move-result p2

    const/4 v0, 0x1

    const/4 v1, 0x0

    const/4 v2, -0x1

    sparse-switch p2, :sswitch_data_76

    goto :goto_42

    :sswitch_22
    const-string p2, "android.intent.action.USER_PRESENT"

    invoke-virtual {p1, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    if-nez p1, :cond_2b

    goto :goto_42

    :cond_2b
    const/4 v2, 0x2

    goto :goto_42

    :sswitch_2d
    const-string p2, "android.intent.action.SCREEN_ON"

    invoke-virtual {p1, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    if-nez p1, :cond_36

    goto :goto_42

    :cond_36
    move v2, v0

    goto :goto_42

    :sswitch_38
    const-string p2, "android.intent.action.SCREEN_OFF"

    invoke-virtual {p1, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    if-nez p1, :cond_41

    goto :goto_42

    :cond_41
    move v2, v1

    :goto_42
    const/16 p1, 0x8

    packed-switch v2, :pswitch_data_84

    goto :goto_74

    .line 227
    :pswitch_48
    invoke-static {p0}, Lcom/etherealnymph/dim/DimAccessibilityService;->-$$Nest$fgetball(Lcom/etherealnymph/dim/DimAccessibilityService;)Lcom/etherealnymph/dim/FloatingBallView;

    move-result-object p0

    invoke-virtual {p0, v1}, Landroid/view/View;->setVisibility(I)V

    goto :goto_74

    :pswitch_50
    const-string p2, "keyguard"

    .line 231
    invoke-virtual {p0, p2}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p2

    check-cast p2, Landroid/app/KeyguardManager;

    if-eqz p2, :cond_61

    .line 232
    invoke-virtual {p2}, Landroid/app/KeyguardManager;->isKeyguardLocked()Z

    move-result p2

    if-eqz p2, :cond_61

    goto :goto_62

    :cond_61
    move v0, v1

    .line 233
    :goto_62
    invoke-static {p0}, Lcom/etherealnymph/dim/DimAccessibilityService;->-$$Nest$fgetball(Lcom/etherealnymph/dim/DimAccessibilityService;)Lcom/etherealnymph/dim/FloatingBallView;

    move-result-object p0

    if-eqz v0, :cond_69

    move v1, p1

    :cond_69
    invoke-virtual {p0, v1}, Landroid/view/View;->setVisibility(I)V

    goto :goto_74

    .line 224
    :pswitch_6d
    invoke-static {p0}, Lcom/etherealnymph/dim/DimAccessibilityService;->-$$Nest$fgetball(Lcom/etherealnymph/dim/DimAccessibilityService;)Lcom/etherealnymph/dim/FloatingBallView;

    move-result-object p0

    invoke-virtual {p0, p1}, Landroid/view/View;->setVisibility(I)V

    :cond_74
    :goto_74
    return-void

    nop

    :sswitch_data_76
    .sparse-switch
        -0x7ed8ea7f -> :sswitch_38
        -0x56ac2893 -> :sswitch_2d
        0x311a1d6c -> :sswitch_22
    .end sparse-switch

    :pswitch_data_84
    .packed-switch 0x0
        :pswitch_6d
        :pswitch_50
        :pswitch_48
    .end packed-switch
.end method
