.class public final synthetic Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda10;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/content/DialogInterface$OnDismissListener;


# instance fields
.field public final synthetic f$0:Lcom/etherealnymph/courseflow/MainActivity;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;)V
    .registers 2

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda10;->f$0:Lcom/etherealnymph/courseflow/MainActivity;

    return-void
.end method


# virtual methods
.method public final onDismiss(Landroid/content/DialogInterface;)V
    .registers 3

    sget p1, Lcom/etherealnymph/courseflow/MainActivity;->$r8$clinit:I

    const-string p1, "courseflow"

    const/4 v0, 0x0

    .line 178
    iget-object p0, p0, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda10;->f$0:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-virtual {p0, p1, v0}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object p0

    invoke-interface {p0}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object p0

    const-string p1, "intro_done"

    const/4 v0, 0x1

    invoke-interface {p0, p1, v0}, Landroid/content/SharedPreferences$Editor;->putBoolean(Ljava/lang/String;Z)Landroid/content/SharedPreferences$Editor;

    move-result-object p0

    invoke-interface {p0}, Landroid/content/SharedPreferences$Editor;->apply()V

    return-void
.end method
