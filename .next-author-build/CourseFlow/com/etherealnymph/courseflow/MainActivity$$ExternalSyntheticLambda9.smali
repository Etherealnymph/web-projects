.class public final synthetic Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda9;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/MainActivity;

.field public final synthetic f$1:Lcom/etherealnymph/courseflow/Sheet;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Sheet;I)V
    .registers 4

    .line 0
    iput p3, p0, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda9;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda9;->f$0:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda9;->f$1:Lcom/etherealnymph/courseflow/Sheet;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/Sheet;Lcom/etherealnymph/courseflow/MainActivity;I)V
    .registers 4

    .line 0
    iput p3, p0, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda9;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda9;->f$1:Lcom/etherealnymph/courseflow/Sheet;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda9;->f$0:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 7

    iget p1, p0, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda9;->$r8$classId:I

    const/4 v0, 0x1

    const-string v1, "intro_done"

    const/4 v2, 0x0

    const-string v3, "courseflow"

    iget-object v4, p0, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda9;->f$1:Lcom/etherealnymph/courseflow/Sheet;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda9;->f$0:Lcom/etherealnymph/courseflow/MainActivity;

    packed-switch p1, :pswitch_data_56

    goto :goto_52

    .line 488
    :pswitch_10
    invoke-virtual {v4}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 489
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->exportTimetable()V

    return-void

    .line 0
    :pswitch_17
    sget p1, Lcom/etherealnymph/courseflow/MainActivity;->$r8$clinit:I

    .line 172
    invoke-virtual {p0, v3, v2}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object p1

    invoke-interface {p1}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object p1

    invoke-interface {p1, v1, v0}, Landroid/content/SharedPreferences$Editor;->putBoolean(Ljava/lang/String;Z)Landroid/content/SharedPreferences$Editor;

    move-result-object p1

    invoke-interface {p1}, Landroid/content/SharedPreferences$Editor;->apply()V

    .line 173
    invoke-virtual {v4}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 174
    invoke-virtual {p0, v2}, Lcom/etherealnymph/courseflow/MainActivity;->maybeAskNotifications(Z)V

    return-void

    .line 0
    :pswitch_2f
    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/MainActivity;->$r8$lambda$RAW-Hv0kfG2O8LCXa7_sjNVrzjc(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    .line 236
    :pswitch_33
    invoke-virtual {v4}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 237
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->importHolidays()V

    return-void

    .line 0
    :pswitch_3a
    sget p1, Lcom/etherealnymph/courseflow/MainActivity;->$r8$clinit:I

    .line 151
    invoke-virtual {p0, v3, v2}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object p1

    invoke-interface {p1}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object p1

    invoke-interface {p1, v1, v0}, Landroid/content/SharedPreferences$Editor;->putBoolean(Ljava/lang/String;Z)Landroid/content/SharedPreferences$Editor;

    move-result-object p1

    invoke-interface {p1}, Landroid/content/SharedPreferences$Editor;->apply()V

    .line 152
    invoke-virtual {v4}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 153
    invoke-virtual {p0, v2}, Lcom/etherealnymph/courseflow/MainActivity;->maybeAskNotifications(Z)V

    return-void

    .line 0
    :goto_52
    invoke-static {p0, v4}, Lcom/etherealnymph/courseflow/Pickers;->$r8$lambda$pQ-wM41ZKWxqp_0bZsbVcFEbSUc(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_data_56
    .packed-switch 0x0
        :pswitch_3a
        :pswitch_33
        :pswitch_2f
        :pswitch_17
        :pswitch_10
    .end packed-switch
.end method
